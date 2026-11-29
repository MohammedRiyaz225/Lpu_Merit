"""
LPU Merit360 Django Admin – Register models for the admin panel.
"""

from django.contrib import admin
from .models import Student, Document, ScholarshipRule, AuditLog


@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display = ['registration_no', 'full_name', 'program', 'lpunest_score', 'twelfth_marks', 'is_admission_confirmed']
    search_fields = ['full_name', 'registration_no', 'email']
    list_filter = ['program', 'is_admission_confirmed', 'category']


@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    list_display = ['title', 'student', 'doc_type', 'status', 'confidence_score', 'upload_date']
    list_filter = ['status', 'doc_type']
    search_fields = ['title', 'student__full_name']


@admin.register(ScholarshipRule)
class ScholarshipRuleAdmin(admin.ModelAdmin):
    list_display = ['name', 'criterion', 'tier_label', 'waiver_percentage', 'is_active']
    list_filter = ['criterion', 'is_active']
    list_editable = ['is_active', 'waiver_percentage']


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ['timestamp', 'actor', 'role', 'action', 'target_student']
    list_filter = ['role', 'action']
    readonly_fields = ['timestamp', 'actor', 'role', 'action', 'target_id', 'target_student',
                       'details', 'status_before', 'status_after', 'confidence_score']
