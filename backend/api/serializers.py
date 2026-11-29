"""
LPU Merit360 – DRF Serializers
"""

from rest_framework import serializers
from .models import Student, Document, ScholarshipRule, AuditLog
import json


class DocumentSerializer(serializers.ModelSerializer):
    extracted_data = serializers.SerializerMethodField()
    checks = serializers.SerializerMethodField()

    class Meta:
        model = Document
        fields = [
            'id', 'doc_type', 'title', 'file_name', 'upload_date', 'status',
            'confidence_score', 'extracted_data', 'checks',
            'tamper_detected', 'tamper_details', 'ai_summary', 'rejection_reason',
            'officer_remarks', 'reviewed_by', 'reviewed_at',
        ]

    def get_extracted_data(self, obj):
        try:
            return json.loads(obj.extracted_data_json or '{}')
        except Exception:
            return {}

    def get_checks(self, obj):
        try:
            return json.loads(obj.checks_json or '[]')
        except Exception:
            return []


class StudentSerializer(serializers.ModelSerializer):
    documents = DocumentSerializer(many=True, read_only=True)

    class Meta:
        model = Student
        fields = '__all__'


class ScholarshipRuleSerializer(serializers.ModelSerializer):
    class Meta:
        model = ScholarshipRule
        fields = '__all__'


class AuditLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = AuditLog
        fields = '__all__'
