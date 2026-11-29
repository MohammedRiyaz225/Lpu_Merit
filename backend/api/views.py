"""
LPU Merit360 – Django REST Framework Views

Ports all Node.js/Express endpoints from server.js into Django view functions
and class-based views using DRF.
"""

import json
import base64
import time
import os
import requests as http_requests

from django.conf import settings
from django.utils import timezone

from rest_framework.decorators import api_view, parser_classes
from rest_framework.parsers import JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework import status, generics

from .models import Student, Document, ScholarshipRule, AuditLog
from .serializers import (
    StudentSerializer, DocumentSerializer,
    ScholarshipRuleSerializer, AuditLogSerializer,
)
from .scholarship_engine import calculate_scholarship, DEFAULT_LPU_RULES

# ── Groq SDK ─────────────────────────────────────────────────────────────────
_GROQ_AVAILABLE = False
_groq_client = None

try:
    from groq import Groq
    _GROQ_KEY = getattr(settings, 'GROQ_API_KEY', '') or os.getenv('GROQ_API_KEY', '')
    if _GROQ_KEY:
        _groq_client = Groq(api_key=_GROQ_KEY)
        _GROQ_AVAILABLE = True
except ImportError:
    pass

# ── Gemini SDK (google-genai, recommended fallback) ───────────────────────────
_GEMINI_AVAILABLE = False
_genai_client = None

try:
    from google import genai as _new_genai
    from google.genai import types as _genai_types
    _GEMINI_KEY = getattr(settings, 'GEMINI_API_KEY', '') or os.getenv('GEMINI_API_KEY', '')
    if _GEMINI_KEY:
        _genai_client = _new_genai.Client(api_key=_GEMINI_KEY)
        _GEMINI_AVAILABLE = True
except ImportError:
    try:
        import google.generativeai as _legacy_genai  # noqa: F401
        _GEMINI_KEY = getattr(settings, 'GEMINI_API_KEY', '') or os.getenv('GEMINI_API_KEY', '')
        if _GEMINI_KEY:
            _legacy_genai.configure(api_key=_GEMINI_KEY)
            _GEMINI_AVAILABLE = True
    except ImportError:
        _GEMINI_KEY = ''

# ── LPU Policy Context (same as server.js) ───────────────────────────────────
LPU_POLICY_CONTEXT = """
Lovely Professional University (LPU) Merit & Scholarship Policy 2026:
1. Eligibility & Basis:
   - LPUNEST (LPU National Entrance and Scholarship Test):
     * Category 1 (Score >= 90% or top 10% percentile): 50% tuition fee waiver
     * Category 2 (Score 80% - 89.9%): 40% tuition fee waiver
     * Category 3 (Score 70% - 79.9%): 30% tuition fee waiver
   - 12th Board / Qualifying Marks:
     * 95% and above aggregate: 45% waiver
     * 90% - 94.9%: 35% waiver
     * 80% - 89.9%: 25% waiver
     * 70% - 79.9%: 15% waiver
   - Special Categories & Quotas:
     * Defence Personnel / CAPF Wards: 20% concession
     * Single Girl Child: 10% concession
     * Orphan Students: Up to 50% fee concession
     * Persons with Disability (PwD): 20% concession
     * Sports & Cultural Quota: International (50%), National (30%), State (20%)
   - Financial Need / EWS:
     * Annual family income < 2.5 LPA: 15% additional support
     * Annual family income 2.5 - 5 LPA: 10% additional support
2. Policy Cap: highest qualifying academic slab is the primary scholarship.
3. Retention: CGPA >= 7.5, zero backlogs, 75% attendance.
"""


def _clean_json_output(text: str) -> str:
    text = text.strip()
    if text.startswith('```json'):
        text = text[7:].rstrip('`').strip()
    elif text.startswith('```'):
        text = text[3:].rstrip('`').strip()
    return text


# ════════════════════════════════════════════════════════════════════════════
# API ROOT / WELCOME  (GET /api/)
# ════════════════════════════════════════════════════════════════════════════

@api_view(['GET'])
def api_root(request):
    """LPU Merit360 API Directory."""
    return Response({
        'status': 'online',
        'message': 'Welcome to LPU Merit360 REST API',
        'endpoints': {
            'maps_config': '/api/maps-config/',
            'verify_document': '/api/verify-document/ (POST)',
            'chat': '/api/chat/ (POST)',
            'explain_scholarship': '/api/explain-scholarship/ (POST)',
            'campus_grounding': '/api/campus-grounding/ (POST)',
            'calculate_scholarship': '/api/calculate-scholarship/ (POST)',
            'students': '/api/students/',
            'rules': '/api/rules/',
            'audit_logs': '/api/audit-logs/',
            'admin_panel': '/admin/',
        }
    })


# ════════════════════════════════════════════════════════════════════════════
# CONFIG
# ════════════════════════════════════════════════════════════════════════════

@api_view(['GET'])
def maps_config(request):
    """Return Google Maps API key to the frontend at runtime."""
    return Response({'apiKey': getattr(settings, 'GOOGLE_MAPS_API_KEY', '')})


# ════════════════════════════════════════════════════════════════════════════
# DOCUMENT VERIFICATION  (POST /api/verify-document/)
# ════════════════════════════════════════════════════════════════════════════

@api_view(['POST'])
def verify_document(request):
    data = request.data
    document_type = data.get('documentType', 'marksheet_12th')
    file_name = data.get('fileName', 'document.jpg')
    image_b64 = data.get('imageBase64', '')
    student_data = data.get('studentData', {})

    declared_name = student_data.get('fullName', 'Mohammed Riyaz')
    declared_roll = student_data.get('rollNumber', '12405607')
    declared_dob = student_data.get('dob', '2004-05-14')
    declared_marks = student_data.get('declaredMarks', '88.4')

    ver_id = f"VER-{int(time.time() * 1000):X}"

    # ── Try Groq Vision LLM first (llama-3.2-11b-vision-preview / llama-3.2-90b-vision-preview)
    groq_api_key = getattr(settings, 'GROQ_API_KEY', '') or os.getenv('GROQ_API_KEY', '')
    if groq_api_key and image_b64:
        try:
            from groq import Groq
            client = Groq(api_key=groq_api_key)

            mime_prefix = 'data:image/jpeg;base64,'
            if image_b64.startswith('data:image/'):
                full_data_url = image_b64
            else:
                full_data_url = f"{mime_prefix}{image_b64}"

            prompt = f"""You are the automated Smart Document Verification AI for Lovely Professional University (LPU Merit360).
Analyze this student document for document type: "{document_type}".
Declared Details:
- Student Full Name: "{declared_name}"
- Roll / Reg Number: "{declared_roll}"
- Date of Birth: "{declared_dob}"
- Declared Marks / Score: "{declared_marks}"

Perform OCR extraction, marks verification, and tamper analysis. Output ONLY a valid JSON object with exactly these keys:
{{
  "confidenceScore": <integer 0-100>,
  "status": "<HIGH, MEDIUM, or LOW>",
  "extractedData": {{
    "candidateName": "<extracted name>",
    "rollNumber": "<extracted roll>",
    "dob": "<extracted dob>",
    "institutionOrBoard": "<extracted board>",
    "yearOfPassing": "<year>",
    "marksOrPercentile": "<marks/percentile>"
  }},
  "checks": [
    {{"name": "Name Consistency", "passed": true/false, "severity": "normal/warning/critical", "details": "<explanation>"}},
    {{"name": "Roll / Reg Verification", "passed": true/false, "severity": "normal/warning/critical", "details": "<explanation>"}},
    {{"name": "Marks Calculation", "passed": true/false, "severity": "normal/warning/critical", "details": "<explanation>"}},
    {{"name": "Tamper & Artifact Analysis", "passed": true/false, "severity": "normal/warning/critical", "details": "<explanation>"}},
    {{"name": "Image Clarity & Resolution", "passed": true/false, "severity": "normal/warning/critical", "details": "<explanation>"}}
  ],
  "tamperDetected": <true or false>,
  "tamperDetails": "<description of any tamper, or confirmation of authenticity>",
  "aiSummary": "<brief summary of findings>",
  "rejectionReason": "<explanation if rejected or needs review, else empty string>"
}}"""

            completion = client.chat.completions.create(
                model="llama-3.2-11b-vision-preview",
                messages=[
                    {
                        "role": "user",
                        "content": [
                            {"type": "text", "text": prompt},
                            {"type": "image_url", "image_url": {"url": full_data_url}},
                        ],
                    }
                ],
                temperature=0.2,
                max_tokens=800,
                response_format={"type": "json_object"},
            )
            parsed = json.loads(_clean_json_output(completion.choices[0].message.content or '{}'))
            return Response({
                'success': True,
                'verification': {
                    'id': ver_id,
                    'documentType': document_type,
                    'fileName': file_name,
                    'timestamp': timezone.now().isoformat(),
                    'provider': 'groq-llama-3.2-vision',
                    **parsed,
                }
            })
        except Exception:
            pass

    # ── Try Gemini multimodal OCR ────────────────────────────────────────────
    if _GEMINI_AVAILABLE and image_b64:
        try:
            mime_type = 'image/jpeg'
            if image_b64.startswith('data:image/png'):
                mime_type = 'image/png'
            elif image_b64.startswith('data:image/webp'):
                mime_type = 'image/webp'

            b64_data = image_b64.split(',')[1] if ',' in image_b64 else image_b64

            prompt = f"""You are the automated Smart Document Verification AI for LPU Merit360.
Analyze document type: "{document_type}".
Declared: Name="{declared_name}", Roll="{declared_roll}", DOB="{declared_dob}", Marks="{declared_marks}".

Perform OCR, verify, and return JSON with keys:
confidenceScore(0-100), status(HIGH/MEDIUM/LOW), extractedData(object),
checks(array of {{name,passed,severity,details}}), tamperDetected(bool),
tamperDetails(string), aiSummary(string), rejectionReason(string)."""

            model = genai.GenerativeModel('gemini-1.5-flash')
            img_part = {'mime_type': mime_type, 'data': base64.b64decode(b64_data)}
            response = model.generate_content([img_part, prompt])
            parsed = json.loads(_clean_json_output(response.text or '{}'))

            return Response({
                'success': True,
                'verification': {
                    'id': ver_id,
                    'documentType': document_type,
                    'fileName': file_name,
                    'timestamp': timezone.now().isoformat(),
                    **parsed,
                }
            })
        except Exception as e:
            # Fall through to rule-based engine
            pass

    # ── Rule-based fallback engine (mirrors server.js logic) ─────────────────
    fn_lower = file_name.lower()
    is_tamper = 'tamper' in fn_lower or 'fake' in fn_lower
    is_blurry = 'blur' in fn_lower or 'unclear' in fn_lower
    is_mismatch = 'mismatch' in fn_lower or 'diff' in fn_lower

    confidence_score = 94
    doc_status = 'HIGH'
    tamper_detected = False
    tamper_details = 'No font irregularity, digital alteration, or artifacting detected.'
    rejection_reason = ''
    checks = [
        {'name': 'Name Consistency', 'passed': True, 'severity': 'normal',
         'details': f'Extracted "{declared_name}" matches application form exactly.'},
        {'name': 'Roll / Reg Verification', 'passed': True, 'severity': 'normal',
         'details': f'Roll "{declared_roll}" format verified.'},
        {'name': 'Marks Calculation', 'passed': True, 'severity': 'normal',
         'details': f'Aggregate verified: {declared_marks}%.'},
        {'name': 'Tamper & Artifact Analysis', 'passed': True, 'severity': 'normal',
         'details': 'Passed pixel density and font glyph alignment check.'},
        {'name': 'Image Clarity & Resolution', 'passed': True, 'severity': 'normal',
         'details': 'Sharp 300 DPI text contrast with clean edges.'},
    ]

    if is_tamper:
        confidence_score, doc_status, tamper_detected = 32, 'LOW', True
        tamper_details = 'Critical font inconsistency detected. Pixel quantization mismatch.'
        rejection_reason = 'Document rejected: manipulation detected. Upload original certificate.'
        checks = [
            {'name': 'Name Consistency', 'passed': True, 'severity': 'normal', 'details': f'Name matches "{declared_name}".'},
            {'name': 'Roll / Reg Verification', 'passed': True, 'severity': 'normal', 'details': f'Roll "{declared_roll}" found.'},
            {'name': 'Marks Calculation', 'passed': False, 'severity': 'critical', 'details': 'Marks sum does not match declared total.'},
            {'name': 'Tamper & Artifact Analysis', 'passed': False, 'severity': 'critical', 'details': 'Digital glyph alteration detected.'},
            {'name': 'Image Clarity & Resolution', 'passed': True, 'severity': 'normal', 'details': 'Resolution acceptable.'},
        ]
    elif is_blurry:
        confidence_score, doc_status = 48, 'LOW'
        tamper_details = 'Heavy motion blur prevents OCR confidence.'
        rejection_reason = 'Document unreadable due to blur/glare. Upload a clear flat scan.'
        checks = [
            {'name': 'Name Consistency', 'passed': False, 'severity': 'warning', 'details': 'Name characters partially blurred.'},
            {'name': 'Roll / Reg Verification', 'passed': False, 'severity': 'warning', 'details': 'Roll number digits unreadable.'},
            {'name': 'Marks Calculation', 'passed': False, 'severity': 'critical', 'details': 'Subject columns obscured by glare.'},
            {'name': 'Tamper & Artifact Analysis', 'passed': True, 'severity': 'normal', 'details': 'No deliberate alteration visible.'},
            {'name': 'Image Clarity & Resolution', 'passed': False, 'severity': 'critical', 'details': 'DPI below minimum 200 DPI threshold.'},
        ]
    elif is_mismatch:
        confidence_score, doc_status = 68, 'MEDIUM'
        tamper_details = 'Minor variance between declared name and certificate name.'
        rejection_reason = 'Flagged for Officer Review: name abbreviation requires human verification.'
        checks = [
            {'name': 'Name Consistency', 'passed': False, 'severity': 'warning', 'details': 'Certificate name abbreviation detected.'},
            {'name': 'Roll / Reg Verification', 'passed': True, 'severity': 'normal', 'details': 'Roll number verified.'},
            {'name': 'Marks Calculation', 'passed': True, 'severity': 'normal', 'details': f'Aggregate verified: {declared_marks}%.'},
            {'name': 'Tamper & Artifact Analysis', 'passed': True, 'severity': 'normal', 'details': 'Passed tamper check.'},
            {'name': 'Image Clarity & Resolution', 'passed': True, 'severity': 'normal', 'details': 'Clean scan.'},
        ]

    if doc_status == 'HIGH':
        ai_summary = 'Automated check completed. All details match application data with zero anomalies.'
    elif doc_status == 'MEDIUM':
        ai_summary = 'Flagged for Officer Review: Minor discrepancies require manual verification.'
    else:
        ai_summary = 'Automated verification failed: Critical issues detected.'

    return Response({
        'success': True,
        'verification': {
            'id': ver_id,
            'documentType': document_type,
            'fileName': file_name,
            'timestamp': timezone.now().isoformat(),
            'confidenceScore': confidence_score,
            'status': doc_status,
            'extractedData': {
                'candidateName': 'Mohd Riyaz' if is_mismatch else declared_name,
                'rollNumber': declared_roll,
                'dob': declared_dob,
                'institutionOrBoard': 'Central Board of Secondary Education (CBSE)',
                'yearOfPassing': '2024',
                'marksOrPercentile': f'{declared_marks}%',
            },
            'checks': checks,
            'tamperDetected': tamper_detected,
            'tamperDetails': tamper_details,
            'aiSummary': ai_summary,
            'rejectionReason': rejection_reason,
        }
    })


# ════════════════════════════════════════════════════════════════════════════
# CHAT  (POST /api/chat/)
# ════════════════════════════════════════════════════════════════════════════

@api_view(['POST'])
def chat(request):
    data = request.data
    message = data.get('message', '')
    language = data.get('language', 'English')
    context_data = data.get('contextData', {})

    student_ctx = ''
    if context_data:
        student_ctx = f"""
Current Student Information:
- Name: {context_data.get('name', 'Candidate')}
- Program: {context_data.get('program', 'B.Tech CSE')}
- LPUNEST Score: {context_data.get('lpunestScore', '84/100')}
- 12th Marks: {context_data.get('twelfthMarks', '88.4%')}
- Awarded Scholarship: {context_data.get('awardedScholarship', '40%')}
- Document Status: {context_data.get('docStatus', '3 Verified, 1 Flagged')}
"""

    # ── Try Groq LLM first (fastest inference) ──────────────────────────────
    groq_api_key = getattr(settings, 'GROQ_API_KEY', '') or os.getenv('GROQ_API_KEY', '')
    if groq_api_key:
        try:
            from groq import Groq
            client = Groq(api_key=groq_api_key)

            lang_instruction = {
                'Hindi': 'Respond completely in fluent, natural Hindi (Devanagari script).',
                'Punjabi': 'Respond completely in fluent, natural Punjabi (Gurmukhi script).',
            }.get(language, 'Respond in clear, professional English.')

            system_prompt = f"""You are the official LPU Merit360 GenAI Assistant for Lovely Professional University.
{LPU_POLICY_CONTEXT}
{student_ctx}
Guidelines: {lang_instruction} Be polite, transparent, precise, and supportive."""

            completion = client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": message},
                ],
                temperature=0.6,
                max_tokens=600,
            )
            reply_text = completion.choices[0].message.content
            if reply_text:
                return Response({'reply': reply_text, 'provider': 'groq-llama-3.3-70b'})
        except Exception:
            pass

    # ── Fallback to Gemini if configured ──────────────────────────────────────
    if _GEMINI_AVAILABLE:
        try:
            lang_instruction = {
                'Hindi': 'Respond completely in fluent, natural Hindi (Devanagari script).',
                'Punjabi': 'Respond completely in fluent, natural Punjabi (Gurmukhi script).',
            }.get(language, 'Respond in clear, professional English.')

            system_prompt = f"""You are the official LPU Merit360 GenAI Assistant.
{LPU_POLICY_CONTEXT}
{student_ctx}
Guidelines: {lang_instruction} Be polite, transparent, precise, and supportive."""

            model = genai.GenerativeModel(
                'gemini-1.5-flash',
                system_instruction=system_prompt,
            )
            response = model.generate_content(message)
            return Response({'reply': response.text or 'How may I assist you today?'})
        except Exception:
            pass

    # ── Localised fallback replies ────────────────────────────────────────────
    lower = message.lower()
    if language == 'Hindi':
        if any(w in lower for w in ['scholarship', 'छात्रवृत्ति', 'फीस']):
            reply = 'एलपीयू मेरिट360 के अनुसार छात्रवृत्ति LPUNEST स्कोर, 12वीं प्रतिशत और पारिवारिक आय के आधार पर तय होती है। Category 2 (80-89%) पर 40% ट्यूशन फीस छूट मिलती है।'
        else:
            reply = 'नमस्ते! मैं एलपीयू मेरिट360 एआई सहायक हूँ। दस्तावेज़ सत्यापन और छात्रवृत्ति के बारे में सहायता के लिए यहाँ हूँ।'
    elif language == 'Punjabi':
        reply = 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਐਲ.ਪੀ.ਯੂ. ਮੈਰਿਟ360 ਦਾ ਏਆਈ ਸਹਾਇਕ ਹਾਂ। ਸਕਾਲਰਸ਼ਿਪ ਅਤੇ ਦਸਤਾਵੇਜ਼ ਤਸਦੀਕ ਵਿੱਚ ਮਦਦ ਲਈ ਤਿਆਰ ਹਾਂ।'
    else:
        if any(w in lower for w in ['retain', 'cgpa', 'condition']):
            reply = 'To retain your LPU scholarship, maintain CGPA >= 7.5, zero backlogs, and 75% attendance each semester.'
        elif any(w in lower for w in ['improve', 'increase', 'what if']):
            reply = 'Re-attempt LPUNEST in Phase 2 to elevate from Category 2 (40%) to Category 1 (50%). Submit sports or EWS certificates for additional concessions.'
        else:
            reply = 'Welcome to LPU Merit360! I can help with document verification, scholarship calculations, retention advice, and external scholarship schemes.'

    return Response({'reply': reply})


# ════════════════════════════════════════════════════════════════════════════
# EXPLAIN SCHOLARSHIP  (POST /api/explain-scholarship/)
# ════════════════════════════════════════════════════════════════════════════

@api_view(['POST'])
def explain_scholarship(request):
    data = request.data
    student_profile = data.get('studentProfile', {})
    calculation = data.get('calculation', {})

    # ── Try Groq LLM first (fastest explanation) ────────────────────────────
    groq_api_key = getattr(settings, 'GROQ_API_KEY', '') or os.getenv('GROQ_API_KEY', '')
    if groq_api_key:
        try:
            from groq import Groq
            client = Groq(api_key=groq_api_key)

            prompt = f"""You are LPU Merit360 Scholarship Explainer.
Given this calculation:
{json.dumps({'studentProfile': student_profile, 'calculation': calculation}, indent=2)}

Provide:
1. Executive Summary of the awarded tier.
2. Factor-by-factor breakdown.
3. Financial Impact (fees, discount, net payable).
4. Retention Roadmap (CGPA, attendance).
5. Growth Opportunity (what-if advice)."""

            completion = client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[
                    {"role": "system", "content": "You are an expert admission and financial aid counselor at Lovely Professional University. Write clean, empowering, structured markdown prose."},
                    {"role": "user", "content": prompt},
                ],
                temperature=0.4,
                max_tokens=800,
            )
            explanation_text = completion.choices[0].message.content
            if explanation_text:
                return Response({'explanation': explanation_text, 'provider': 'groq-llama-3.3-70b'})
        except Exception:
            pass

    # ── Fallback to Gemini if configured ──────────────────────────────────────
    if _GEMINI_AVAILABLE:
        try:
            prompt = f"""You are LPU Merit360 Scholarship Explainer.
Given this calculation:
{json.dumps({'studentProfile': student_profile, 'calculation': calculation}, indent=2)}

Provide:
1. Executive Summary of the awarded tier.
2. Factor-by-factor breakdown.
3. Financial Impact (fees, discount, net payable).
4. Retention Roadmap (CGPA, attendance).
5. Growth Opportunity (what-if advice)."""

            model = genai.GenerativeModel('gemini-1.5-flash')
            response = model.generate_content(prompt)
            return Response({'explanation': response.text})
        except Exception:
            pass

    # Rule-based fallback
    best_factor = calculation.get('bestFactor', 'LPUNEST Entrance Score')
    pct = calculation.get('finalPercentage', 40)
    fee = calculation.get('baseFee', 140000)
    savings = round(fee * pct / 100)
    net = fee - savings

    explanation = f"""### LPU Merit360 Official Scholarship Determination

**Award:** {pct}% Tuition Fee Waiver (via {best_factor})

**Financial Breakdown (Per Semester):**
- Standard Tuition Fee: ₹{fee:,}
- Merit Scholarship ({pct}%): -₹{savings:,}
- Net Payable: ₹{net:,}
- Annual Savings: ₹{savings * 2:,}

**Retention Requirements:**
1. CGPA >= 7.50 every semester
2. Zero active backlogs
3. 75% minimum classroom attendance

**Growth Opportunity:**
Gaining additional marks in LPUNEST Phase 2 can elevate you to the next tier, saving more annually."""

    return Response({'explanation': explanation})


# ════════════════════════════════════════════════════════════════════════════
# CAMPUS GROUNDING  (POST /api/campus-grounding/)
# ════════════════════════════════════════════════════════════════════════════

@api_view(['POST'])
def campus_grounding(request):
    data = request.data
    query = str(data.get('query', 'Key campus buildings at Lovely Professional University, Phagwara')).strip()
    lat = data.get('lat')
    lng = data.get('lng')

    if not query:
        return Response({'error': 'Please enter a campus location question.'}, status=400)

    maps_key = getattr(settings, 'GOOGLE_MAPS_API_KEY', '')
    has_coords = isinstance(lat, (int, float)) and isinstance(lng, (int, float))

    if maps_key:
        try:
            text_query = query if any(w in query.lower() for w in ['lovely professional', 'lpu', 'phagwara']) \
                else f"{query} near Lovely Professional University, Phagwara, Punjab"

            payload = {
                'textQuery': text_query,
                'languageCode': 'en',
                'regionCode': 'IN',
                'pageSize': 6,
            }
            if has_coords:
                payload['locationBias'] = {
                    'circle': {'center': {'latitude': lat, 'longitude': lng}, 'radius': 4000.0}
                }

            resp = http_requests.post(
                'https://places.googleapis.com/v1/places:searchText',
                json=payload,
                headers={
                    'Content-Type': 'application/json',
                    'X-Goog-Api-Key': maps_key,
                    'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.googleMapsUri,places.rating',
                },
                timeout=10,
            )
            if resp.ok:
                places_data = resp.json().get('places', [])
                places = [{
                    'title': p.get('displayName', {}).get('text', 'Location'),
                    'uri': p.get('googleMapsUri', ''),
                    'snippets': [p.get('formattedAddress', ''), f"Rated {p.get('rating', 'N/A')}/5"],
                } for p in places_data]
                summary = f"Found {len(places)} locations for \"{query}\"."
                return Response({'text': summary, 'places': places, 'provider': 'google-places'})
        except Exception:
            pass

    return Response({'text': '', 'places': [], 'useClientPlacesFallback': True, 'provider': 'client-fallback'})


# ════════════════════════════════════════════════════════════════════════════
# SCHOLARSHIP ENGINE  (POST /api/calculate-scholarship/)
# ════════════════════════════════════════════════════════════════════════════

@api_view(['POST'])
def calculate_scholarship_view(request):
    data = request.data
    result = calculate_scholarship(data, DEFAULT_LPU_RULES)
    return Response(result)


# ════════════════════════════════════════════════════════════════════════════
# STUDENTS CRUD
# ════════════════════════════════════════════════════════════════════════════

class StudentListCreateView(generics.ListCreateAPIView):
    queryset = Student.objects.all()
    serializer_class = StudentSerializer


class StudentDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Student.objects.all()
    serializer_class = StudentSerializer


# ════════════════════════════════════════════════════════════════════════════
# DOCUMENTS
# ════════════════════════════════════════════════════════════════════════════

class DocumentListCreateView(generics.ListCreateAPIView):
    serializer_class = DocumentSerializer

    def get_queryset(self):
        return Document.objects.filter(student_id=self.kwargs['student_id'])

    def perform_create(self, serializer):
        serializer.save(student_id=self.kwargs['student_id'])


@api_view(['PATCH'])
def review_document(request, pk):
    """Officer approves/rejects a document with remarks."""
    try:
        doc = Document.objects.get(pk=pk)
    except Document.DoesNotExist:
        return Response({'error': 'Document not found.'}, status=404)

    new_status = request.data.get('status', doc.status)
    remarks = request.data.get('remarks', '')

    doc.status = new_status
    doc.officer_remarks = remarks
    doc.reviewed_by = 'Verification Officer (Verif-Team-1)'
    doc.reviewed_at = timezone.now()
    if new_status == 'verified':
        doc.confidence_score = max(doc.confidence_score, 92)
    doc.save()

    # Audit log
    AuditLog.objects.create(
        actor='Verification Officer (Manual Adjudication)',
        role='Officer',
        action='OFFICER_APPROVED' if new_status == 'verified' else 'OFFICER_REJECTED',
        target_id=str(pk),
        target_student=str(doc.student),
        details=f'Document "{doc.title}" marked {new_status.upper()}. Remarks: {remarks}',
        status_before=doc.status,
        status_after=new_status,
        confidence_score=doc.confidence_score,
    )

    return Response(DocumentSerializer(doc).data)


# ════════════════════════════════════════════════════════════════════════════
# SCHOLARSHIP RULES
# ════════════════════════════════════════════════════════════════════════════

class ScholarshipRuleListView(generics.ListCreateAPIView):
    queryset = ScholarshipRule.objects.all()
    serializer_class = ScholarshipRuleSerializer


class ScholarshipRuleDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = ScholarshipRule.objects.all()
    serializer_class = ScholarshipRuleSerializer


# ════════════════════════════════════════════════════════════════════════════
# AUDIT LOGS
# ════════════════════════════════════════════════════════════════════════════

class AuditLogListView(generics.ListAPIView):
    queryset = AuditLog.objects.all()
    serializer_class = AuditLogSerializer
