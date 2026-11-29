"""
WSGI config for LPU Merit360.
"""

import os
from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'lpu_merit360.settings')
application = get_wsgi_application()
