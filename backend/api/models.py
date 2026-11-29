"""
LPU Merit360 – Django Models
Represents Students, Documents, Scholarship rules, and Audit Logs.
"""

from django.db import models
import json


class Student(models.Model):
    """Core student profile linked to their application."""
    registration_no = models.CharField(max_length=20, unique=True)
    full_name = models.CharField(max_length=200)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=20, blank=True)
    dob = models.DateField(null=True, blank=True)
    gender = models.CharField(max_length=20, blank=True)
    aadhaar_masked = models.CharField(max_length=20, blank=True)
    program = models.CharField(max_length=200)
    department = models.CharField(max_length=200, blank=True)
    academic_year = models.CharField(max_length=20, default='2026-2027')

    # Academic scores
    lpunest_score = models.FloatField(default=0)
    lpunest_percentile = models.FloatField(default=0)
    twelfth_board = models.CharField(max_length=200, blank=True)
    twelfth_marks = models.FloatField(default=0)
    tenth_marks = models.FloatField(default=0)

    # Category & quotas
    category = models.CharField(max_length=50, default='General')
    special_quota = models.CharField(max_length=100, default='None')
    annual_family_income = models.IntegerField(default=0)
    sports_achievement = models.CharField(max_length=50, default='None')
    sports_discipline = models.CharField(max_length=100, blank=True)

    avatar_url = models.URLField(blank=True)
    is_admission_confirmed = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['registration_no']

    def __str__(self):
        return f"{self.full_name} ({self.registration_no})"


class Document(models.Model):
    """Uploaded document linked to a student."""
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('verified', 'Verified'),
        ('flagged', 'Flagged'),
        ('rejected', 'Rejected'),
    ]
    TYPE_CHOICES = [
        ('marksheet_12th', '12th Marksheet'),
        ('marksheet_10th', '10th Marksheet'),
        ('lpunest_scorecard', 'LPUNEST Scorecard'),
        ('id_proof_aadhaar', 'Aadhaar ID Proof'),
        ('income_certificate', 'Income Certificate'),
        ('sports_certificate', 'Sports Certificate'),
        ('other', 'Other'),
    ]

    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='documents')
    doc_type = models.CharField(max_length=50, choices=TYPE_CHOICES)
    title = models.CharField(max_length=200)
    file_name = models.CharField(max_length=255)
    file = models.FileField(upload_to='documents/', null=True, blank=True)
    upload_date = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    confidence_score = models.IntegerField(default=0)

    # AI extraction results (stored as JSON text)
    extracted_data_json = models.TextField(blank=True, default='{}')
    checks_json = models.TextField(blank=True, default='[]')

    tamper_detected = models.BooleanField(default=False)
    tamper_details = models.TextField(blank=True)
    ai_summary = models.TextField(blank=True)
    rejection_reason = models.TextField(blank=True)

    # Officer review
    officer_remarks = models.TextField(blank=True)
    reviewed_by = models.CharField(max_length=200, blank=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-upload_date']

    def __str__(self):
        return f"{self.title} – {self.student.full_name}"

    @property
    def extracted_data(self):
        return json.loads(self.extracted_data_json or '{}')

    @property
    def checks(self):
        return json.loads(self.checks_json or '[]')


class ScholarshipRule(models.Model):
    """Admin-editable scholarship rule slabs."""
    CRITERION_CHOICES = [
        ('lpunest', 'LPUNEST Score'),
        ('twelfth', '12th Board Marks'),
        ('quota', 'Special Quota'),
        ('sports', 'Sports Achievement'),
        ('income', 'Family Income'),
    ]

    rule_id = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=200)
    criterion = models.CharField(max_length=20, choices=CRITERION_CHOICES)
    tier_label = models.CharField(max_length=100)
    min_score = models.FloatField(default=0)
    max_score = models.FloatField(default=100)
    waiver_percentage = models.IntegerField(default=0)
    quota_category = models.CharField(max_length=100, blank=True)
    is_active = models.BooleanField(default=True)
    description = models.TextField(blank=True)

    class Meta:
        ordering = ['-waiver_percentage']

    def __str__(self):
        return f"{self.name} ({self.waiver_percentage}%)"


class AuditLog(models.Model):
    """Immutable audit trail for all actions."""
    timestamp = models.DateTimeField(auto_now_add=True)
    actor = models.CharField(max_length=200)
    role = models.CharField(max_length=50)
    action = models.CharField(max_length=100)
    target_id = models.CharField(max_length=100)
    target_student = models.CharField(max_length=200, blank=True)
    details = models.TextField(blank=True)
    status_before = models.CharField(max_length=50, blank=True)
    status_after = models.CharField(max_length=50, blank=True)
    confidence_score = models.IntegerField(null=True, blank=True)

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        return f"[{self.timestamp}] {self.actor} – {self.action}"
