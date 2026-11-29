"""
ASGI config for LPU Merit360.
"""

import os
from django.core.asgi import get_asgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'lpu_merit360.settings')
application = get_asgi_application()
