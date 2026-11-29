"""
LPU Merit360 – Scholarship Engine (Python port of scholarshipEngine.js)
Pure Python, no Django dependencies — usable anywhere.
"""

DEFAULT_LPU_RULES = [
    # LPUNEST Slabs
    {'id': 'lpu-nest-cat1', 'name': 'LPUNEST Category 1', 'criterion': 'lpunest',
     'tierLabel': 'Category 1 (Top Bracket)', 'minScore': 90, 'maxScore': 100,
     'waiverPercentage': 50, 'isActive': True,
     'description': 'Candidates scoring 90% or above in LPUNEST.'},
    {'id': 'lpu-nest-cat2', 'name': 'LPUNEST Category 2', 'criterion': 'lpunest',
     'tierLabel': 'Category 2 (Merit Bracket)', 'minScore': 80, 'maxScore': 89.99,
     'waiverPercentage': 40, 'isActive': True,
     'description': 'Candidates scoring between 80% and 89.9% in LPUNEST.'},
    {'id': 'lpu-nest-cat3', 'name': 'LPUNEST Category 3', 'criterion': 'lpunest',
     'tierLabel': 'Category 3 (Qualifying Bracket)', 'minScore': 70, 'maxScore': 79.99,
     'waiverPercentage': 30, 'isActive': True,
     'description': 'Candidates scoring between 70% and 79.9% in LPUNEST.'},
    # 12th Board Slabs
    {'id': 'board-cat1', 'name': '12th Board 95%+', 'criterion': 'twelfth',
     'tierLabel': 'Class 12th Elite', 'minScore': 95, 'maxScore': 100,
     'waiverPercentage': 45, 'isActive': True,
     'description': 'Aggregating 95% or higher in CBSE, ICSE or State Board.'},
    {'id': 'board-cat2', 'name': '12th Board 90-94.9%', 'criterion': 'twelfth',
     'tierLabel': 'Class 12th Distinction', 'minScore': 90, 'maxScore': 94.99,
     'waiverPercentage': 35, 'isActive': True,
     'description': 'Aggregating 90% to 94.9% in Qualifying Board.'},
    {'id': 'board-cat3', 'name': '12th Board 80-89.9%', 'criterion': 'twelfth',
     'tierLabel': 'Class 12th First Division', 'minScore': 80, 'maxScore': 89.99,
     'waiverPercentage': 25, 'isActive': True,
     'description': 'Aggregating 80% to 89.9% in Qualifying Board.'},
    {'id': 'board-cat4', 'name': '12th Board 70-79.9%', 'criterion': 'twelfth',
     'tierLabel': 'Class 12th Merit Pass', 'minScore': 70, 'maxScore': 79.99,
     'waiverPercentage': 15, 'isActive': True,
     'description': 'Aggregating 70% to 79.9% in Qualifying Board.'},
    # Special Quotas
    {'id': 'quota-defence', 'name': 'Defence / CAPF Personnel Wards', 'criterion': 'quota',
     'tierLabel': 'Defence Wards Scheme', 'minScore': 1, 'maxScore': 1,
     'waiverPercentage': 20, 'quotaCategory': 'Defence / CAPF', 'isActive': True,
     'description': 'Fee concession for wards of serving/retired defence personnel.'},
    {'id': 'quota-girl-child', 'name': 'Single Girl Child Concession', 'criterion': 'quota',
     'tierLabel': 'Beti Padhao Scheme', 'minScore': 1, 'maxScore': 1,
     'waiverPercentage': 10, 'quotaCategory': 'Single Girl Child', 'isActive': True,
     'description': 'Encouraging higher education for families with a single female child.'},
    {'id': 'quota-orphan', 'name': 'Orphan Support Scholarship', 'criterion': 'quota',
     'tierLabel': 'Humanitarian Quota', 'minScore': 1, 'maxScore': 1,
     'waiverPercentage': 50, 'quotaCategory': 'Orphan', 'isActive': True,
     'description': 'Comprehensive financial relief for students without parents.'},
    {'id': 'quota-pwd', 'name': 'Persons with Disabilities (PwD)', 'criterion': 'quota',
     'tierLabel': 'Divyangjan Support', 'minScore': 1, 'maxScore': 1,
     'waiverPercentage': 20, 'quotaCategory': 'PwD', 'isActive': True,
     'description': 'Concession for applicants with benchmark disability.'},
    # Sports
    {'id': 'sports-international', 'name': 'International Sports Representation',
     'criterion': 'sports', 'tierLabel': 'International Athlete',
     'minScore': 1, 'maxScore': 1, 'waiverPercentage': 50,
     'quotaCategory': 'International', 'isActive': True,
     'description': 'Represented country in Olympic / Asian / Commonwealth federations.'},
    {'id': 'sports-national', 'name': 'National Sports Medalist',
     'criterion': 'sports', 'tierLabel': 'National Athlete',
     'minScore': 1, 'maxScore': 1, 'waiverPercentage': 30,
     'quotaCategory': 'National', 'isActive': True,
     'description': 'Participation or medal in SGFI / AIU National Games.'},
    {'id': 'sports-state', 'name': 'State Level Sports Champion',
     'criterion': 'sports', 'tierLabel': 'State Athlete',
     'minScore': 1, 'maxScore': 1, 'waiverPercentage': 20,
     'quotaCategory': 'State', 'isActive': True,
     'description': 'First or second position in official State Championship.'},
    # EWS Income
    {'id': 'income-ews-1', 'name': 'EWS Under ₹2.5 LPA', 'criterion': 'income',
     'tierLabel': 'EWS Tier 1', 'minScore': 0, 'maxScore': 250000,
     'waiverPercentage': 15, 'isActive': True,
     'description': 'Verified family annual income below ₹2,50,000.'},
    {'id': 'income-ews-2', 'name': 'EWS ₹2.5 – ₹5 LPA', 'criterion': 'income',
     'tierLabel': 'EWS Tier 2', 'minScore': 250001, 'maxScore': 500000,
     'waiverPercentage': 10, 'isActive': True,
     'description': 'Verified family annual income between ₹2,50,001 and ₹5,00,000.'},
]

PROGRAM_TUITION_FEES = {
    'B.Tech Computer Science and Engineering': 140000,
    'B.Tech Artificial Intelligence & Data Science': 140000,
    'B.Tech Electronics & Communication': 120000,
    'Bachelor of Business Administration (BBA)': 95000,
    'Master of Business Administration (MBA)': 190000,
    'Bachelor of Pharmacy (B.Pharm)': 110000,
    'Bachelor of Design (B.Des)': 125000,
    'B.Sc (Hons.) Agriculture': 105000,
}


def calculate_scholarship(data: dict, rules: list = None) -> dict:
    """
    Calculate scholarship for a student based on LPU 2026 policy.
    `data` keys: program, lpunestScore, twelfthMarks, specialQuota,
                 annualFamilyIncome, sportsAchievement
    """
    if rules is None:
        rules = DEFAULT_LPU_RULES

    program = data.get('program', 'B.Tech Computer Science and Engineering')
    base_fee = PROGRAM_TUITION_FEES.get(program, 140000)
    policy_cap = 50  # Max merit cap

    factors = []

    # 1. LPUNEST
    lpunest_score = data.get('lpunestScore', 0) or 0
    lpunest_rules = sorted(
        [r for r in rules if r.get('isActive') and r['criterion'] == 'lpunest'],
        key=lambda r: r['waiverPercentage'], reverse=True
    )
    lpunest_match = next(
        (r for r in lpunest_rules if lpunest_score >= r['minScore'] and lpunest_score <= r['maxScore']),
        None
    )
    if lpunest_match:
        factors.append({
            'factorName': lpunest_match['name'],
            'categoryType': 'entrance',
            'achievedValue': f"{lpunest_score}/100",
            'waiverPercentage': lpunest_match['waiverPercentage'],
            'isPrimaryAward': False,
            'remarks': f"LPUNEST Score {lpunest_score}% → {lpunest_match['tierLabel']}",
        })

    # 2. 12th Board
    twelfth_marks = data.get('twelfthMarks', 0) or 0
    twelfth_rules = sorted(
        [r for r in rules if r.get('isActive') and r['criterion'] == 'twelfth'],
        key=lambda r: r['waiverPercentage'], reverse=True
    )
    twelfth_match = next(
        (r for r in twelfth_rules if twelfth_marks >= r['minScore'] and twelfth_marks <= r['maxScore']),
        None
    )
    if twelfth_match:
        factors.append({
            'factorName': twelfth_match['name'],
            'categoryType': 'academic',
            'achievedValue': f"{twelfth_marks}%",
            'waiverPercentage': twelfth_match['waiverPercentage'],
            'isPrimaryAward': False,
            'remarks': f"12th aggregate {twelfth_marks}% → {twelfth_match['tierLabel']}",
        })

    # 3. Special Quota
    special_quota = data.get('specialQuota', 'None') or 'None'
    if special_quota != 'None':
        quota_match = next(
            (r for r in rules if r.get('isActive') and r['criterion'] == 'quota'
             and r.get('quotaCategory') == special_quota),
            None
        )
        if quota_match:
            factors.append({
                'factorName': quota_match['name'],
                'categoryType': 'quota',
                'achievedValue': special_quota,
                'waiverPercentage': quota_match['waiverPercentage'],
                'isPrimaryAward': False,
                'remarks': f"{special_quota} → {quota_match['waiverPercentage']}% concession",
            })

    # 4. Sports
    sports = data.get('sportsAchievement', 'None') or 'None'
    if sports != 'None':
        sports_match = next(
            (r for r in rules if r.get('isActive') and r['criterion'] == 'sports'
             and r.get('quotaCategory') == sports),
            None
        )
        if sports_match:
            factors.append({
                'factorName': sports_match['name'],
                'categoryType': 'sports',
                'achievedValue': f"{sports} Level",
                'waiverPercentage': sports_match['waiverPercentage'],
                'isPrimaryAward': False,
                'remarks': f"{sports} sports → {sports_match['waiverPercentage']}% concession",
            })

    # 5. Income / EWS
    income = data.get('annualFamilyIncome', 0) or 0
    if income > 0:
        income_match = next(
            (r for r in rules if r.get('isActive') and r['criterion'] == 'income'
             and income >= r['minScore'] and income <= r['maxScore']),
            None
        )
        if income_match:
            factors.append({
                'factorName': income_match['name'],
                'categoryType': 'income',
                'achievedValue': f"₹{income / 100000:.1f} LPA",
                'waiverPercentage': income_match['waiverPercentage'],
                'isPrimaryAward': False,
                'remarks': f"Income grant {income_match['waiverPercentage']}%",
            })

    # Best-fit: highest single factor (LPU non-cumulative policy)
    highest_pct = 0
    best_factor_name = 'None'
    if factors:
        factors_sorted = sorted(factors, key=lambda f: f['waiverPercentage'], reverse=True)
        highest_pct = factors_sorted[0]['waiverPercentage']
        best_factor_name = factors_sorted[0]['factorName']
        factors_sorted[0]['isPrimaryAward'] = True

    final_pct = min(highest_pct, policy_cap)
    discount = round(base_fee * final_pct / 100)
    net_fee = base_fee - discount

    return {
        'baseFee': base_fee,
        'finalPercentage': final_pct,
        'bestFactor': best_factor_name,
        'discountAmount': discount,
        'netPayableFee': net_fee,
        'annualSavings': discount * 2,
        'factors': factors,
        'retentionRules': {'minCgpa': 7.5, 'maxBacklogs': 0, 'minAttendance': 75},
        'policyCapPercentage': policy_cap,
    }
