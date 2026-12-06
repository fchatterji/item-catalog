"""Settings for the pytest suite: the base settings plus a throwaway secret."""

import os

os.environ.setdefault("DJANGO_SECRET_KEY", "test-only-not-secret")

from backend.settings import *  # noqa: E402, F403
