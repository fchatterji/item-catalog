import pytest
from rest_framework.test import APIClient

from item_catalog.models import Category, Item

pytestmark = pytest.mark.django_db


@pytest.fixture
def client() -> APIClient:
    return APIClient()


@pytest.fixture
def books() -> Category:
    return Category.objects.create(name="Books")


@pytest.fixture
def games() -> Category:
    return Category.objects.create(name="Games")


@pytest.fixture
def novel(books: Category) -> Item:
    return Item.objects.create(name="Dune", description="Sci-fi novel", category=books)


class TestCategories:
    def test_list_is_ordered_by_creation(self, client, books, games):
        response = client.get("/categories.json")

        assert response.status_code == 200
        assert response.json() == [
            {"id": books.id, "name": "Books"},
            {"id": games.id, "name": "Games"},
        ]

    def test_create(self, client):
        response = client.post("/categories.json", {"name": "Music"}, format="json")

        assert response.status_code == 201
        assert response.json()["name"] == "Music"
        assert Category.objects.filter(name="Music").exists()

    def test_create_requires_name(self, client):
        response = client.post("/categories/", {}, format="json")

        assert response.status_code == 400
        assert "name" in response.json()

    def test_create_rejects_too_long_name(self, client):
        response = client.post("/categories/", {"name": "x" * 101}, format="json")

        assert response.status_code == 400

    def test_retrieve(self, client, books):
        response = client.get(f"/category/{books.id}.json")

        assert response.status_code == 200
        assert response.json() == {"id": books.id, "name": "Books"}

    def test_retrieve_missing_returns_404(self, client):
        assert client.get("/category/999.json").status_code == 404

    def test_update(self, client, books):
        response = client.put(
            f"/category/{books.id}.json", {"name": "Novels"}, format="json"
        )

        assert response.status_code == 200
        books.refresh_from_db()
        assert books.name == "Novels"

    def test_delete_cascades_to_items(self, client, books, novel):
        response = client.delete(f"/category/{books.id}.json")

        assert response.status_code == 204
        assert not Category.objects.exists()
        assert not Item.objects.exists()


class TestItems:
    def test_list_includes_category_name(self, client, books, novel):
        response = client.get("/items.json")

        assert response.status_code == 200
        assert response.json() == [
            {
                "id": novel.id,
                "name": "Dune",
                "description": "Sci-fi novel",
                "category": books.id,
                "category_name": "Books",
            }
        ]

    def test_create(self, client, games):
        payload = {"name": "Chess", "description": "Board game", "category": games.id}

        response = client.post("/items/", payload, format="json")

        assert response.status_code == 201
        assert response.json()["category_name"] == "Games"
        assert Item.objects.get(name="Chess").category == games

    def test_create_accepts_category_id_as_string(self, client, games):
        # The Angular <select> may post the category id as a string.
        payload = {"name": "Go", "description": "Board game", "category": str(games.id)}

        assert client.post("/items/", payload, format="json").status_code == 201

    def test_create_with_unknown_category_fails(self, client):
        payload = {"name": "Orphan", "description": "", "category": 999}

        response = client.post("/items/", payload, format="json")

        assert response.status_code == 400
        assert "category" in response.json()

    def test_category_name_is_read_only(self, client, books, games):
        payload = {
            "name": "Chess",
            "description": "Board game",
            "category": games.id,
            "category_name": "Ignored",
        }

        response = client.post("/items/", payload, format="json")

        assert response.json()["category_name"] == "Games"

    def test_retrieve(self, client, novel):
        response = client.get(f"/item/{novel.id}.json")

        assert response.status_code == 200
        assert response.json()["name"] == "Dune"

    def test_update_moves_item_to_other_category(self, client, novel, games):
        payload = {"name": "Dune", "description": "Board game", "category": games.id}

        response = client.put(f"/item/{novel.id}.json", payload, format="json")

        assert response.status_code == 200
        assert response.json()["category_name"] == "Games"
        novel.refresh_from_db()
        assert novel.category == games

    def test_delete(self, client, novel):
        assert client.delete(f"/item/{novel.id}.json").status_code == 204
        assert not Item.objects.exists()

    def test_delete_missing_returns_404(self, client):
        assert client.delete("/item/999.json").status_code == 404


class TestFrontendConfig:
    def test_google_login_disabled_by_default(self, client, settings):
        settings.GOOGLE_CLIENT_ID = ""

        response = client.get("/config.json")

        assert response.status_code == 200
        assert response.json() == {"googleClientId": ""}

    def test_exposes_google_client_id(self, client, settings):
        settings.GOOGLE_CLIENT_ID = "example.apps.googleusercontent.com"

        response = client.get("/config/")

        assert response.json() == {
            "googleClientId": "example.apps.googleusercontent.com"
        }


def test_cors_allows_the_angular_dev_server(client, settings):
    settings.CORS_ALLOWED_ORIGINS = ["http://localhost:4200"]

    response = client.get("/categories.json", HTTP_ORIGIN="http://localhost:4200")

    assert response["Access-Control-Allow-Origin"] == "http://localhost:4200"


def test_cors_rejects_unknown_origins(client, settings):
    settings.CORS_ALLOWED_ORIGINS = ["http://localhost:4200"]

    response = client.get("/categories.json", HTTP_ORIGIN="https://evil.example")

    assert "Access-Control-Allow-Origin" not in response
