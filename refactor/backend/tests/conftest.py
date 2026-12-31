import json
import os
import sys
import tempfile
from pathlib import Path

import pytest

BACKEND_DIR = Path(__file__).resolve().parent.parent
os.chdir(BACKEND_DIR)
sys.path.insert(0, str(BACKEND_DIR))

TEST_USERS_FILE = os.path.join(tempfile.mkdtemp(), "users.json")
os.environ["USERS_FILE"] = TEST_USERS_FILE
os.environ["JWT_SECRET_KEY"] = "pytest-only-secret-key-0123456789-abcdef"

import app as app_module

@pytest.fixture(autouse=True)
def clean_users():
	"""Every test starts with an empty user file. The real users.json is never touched."""
	with open(TEST_USERS_FILE, "w", encoding="utf-8") as f:
		json.dump([], f)

@pytest.fixture
def client():
	app_module.app.config["TESTING"] = True
	return app_module.app.test_client()

@pytest.fixture
def make_user(client):
	"""Registers a user, logs in, and returns the Authorization header."""
	def _make(username="alice", password="Passw0rd!"):
		client.post("/signup", json={
			"username": username,
			"email": f"{username}@example.com",
			"password": password,
			"confirmPassword": password,
		})
		res = client.post("/login", json={"username": username, "password": password})
		return {"Authorization": f"Bearer {res.get_json()['token']}"}
	return _make
