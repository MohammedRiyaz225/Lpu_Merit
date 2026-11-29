"""
LPU Merit360 – API URL Configuration

All endpoints are prefixed with /api/ from the root urls.py.
"""

from django.urls import path
from . import views

urlpatterns = [
    # ── API Root ────────────────────────────────────────────────────────────
    path('', views.api_root, name='api-root'),

    # ── Config ──────────────────────────────────────────────────────────────
    path('maps-config/', views.maps_config, name='maps-config'),

    # ── AI / Gemini endpoints ────────────────────────────────────────────────
    path('verify-document/', views.verify_document, name='verify-document'),
    path('chat/', views.chat, name='chat'),
    path('explain-scholarship/', views.explain_scholarship, name='explain-scholarship'),
    path('campus-grounding/', views.campus_grounding, name='campus-grounding'),

    # ── Scholarship engine ───────────────────────────────────────────────────
    path('calculate-scholarship/', views.calculate_scholarship_view, name='calculate-scholarship'),

    # ── Students (CRUD) ──────────────────────────────────────────────────────
    path('students/', views.StudentListCreateView.as_view(), name='student-list'),
    path('students/<int:pk>/', views.StudentDetailView.as_view(), name='student-detail'),

    # ── Documents ────────────────────────────────────────────────────────────
    path('students/<int:student_id>/documents/', views.DocumentListCreateView.as_view(), name='document-list'),
    path('documents/<int:pk>/review/', views.review_document, name='document-review'),

    # ── Scholarship Rules (admin) ─────────────────────────────────────────────
    path('rules/', views.ScholarshipRuleListView.as_view(), name='rule-list'),
    path('rules/<int:pk>/', views.ScholarshipRuleDetailView.as_view(), name='rule-detail'),

    # ── Audit Logs ───────────────────────────────────────────────────────────
    path('audit-logs/', views.AuditLogListView.as_view(), name='audit-log-list'),
]
