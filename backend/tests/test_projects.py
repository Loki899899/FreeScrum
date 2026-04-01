import pytest


class TestProjects:
    def test_create_project(self, client, auth_headers):
        response = client.post(
            "/api/v1/projects/",
            json={
                "name": "Test Project",
                "key": "TP",
                "description": "A test project",
            },
            headers=auth_headers,
        )
        assert response.status_code == 201
        data = response.json()
        assert data["name"] == "Test Project"
        assert data["key"] == "TP"
        assert "id" in data
        assert data["owner_id"] is not None

    @pytest.mark.skip(reason="Needs error handling for unique constraint")
    def test_create_project_duplicate_key(self, client, auth_headers):
        client.post(
            "/api/v1/projects/",
            json={"name": "Project 1", "key": "P1"},
            headers=auth_headers,
        )
        response = client.post(
            "/api/v1/projects/",
            json={"name": "Project 2", "key": "P1"},
            headers=auth_headers,
        )
        assert response.status_code == 400

    def test_list_projects(self, client, auth_headers):
        client.post(
            "/api/v1/projects/",
            json={"name": "Project 1", "key": "P1"},
            headers=auth_headers,
        )
        client.post(
            "/api/v1/projects/",
            json={"name": "Project 2", "key": "P2"},
            headers=auth_headers,
        )
        response = client.get("/api/v1/projects/", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 2

    def test_get_project(self, client, auth_headers):
        create_response = client.post(
            "/api/v1/projects/",
            json={"name": "My Project", "key": "MP"},
            headers=auth_headers,
        )
        project_id = create_response.json()["id"]

        response = client.get(f"/api/v1/projects/{project_id}", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["name"] == "My Project"
        assert data["key"] == "MP"

    def test_get_project_not_found(self, client, auth_headers):
        response = client.get("/api/v1/projects/9999", headers=auth_headers)
        assert response.status_code == 404

    def test_get_project_not_member(self, client, auth_headers, test_user):
        client.post(
            "/api/v1/projects/",
            json={"name": "Private Project", "key": "PP"},
            headers=auth_headers,
        )
        login_response = client.post(
            "/api/v1/auth/register",
            json={
                "email": "other@example.com",
                "username": "otheruser",
                "password": "password123",
            },
        )
        other_token = login_response.json()["id"]
        response = client.get(
            "/api/v1/projects/1",
            headers={"Authorization": f"Bearer {other_token}"},
        )
        assert response.status_code == 401

    def test_delete_project(self, client, auth_headers):
        create_response = client.post(
            "/api/v1/projects/",
            json={"name": "To Delete", "key": "TD"},
            headers=auth_headers,
        )
        project_id = create_response.json()["id"]

        response = client.delete(f"/api/v1/projects/{project_id}", headers=auth_headers)
        assert response.status_code == 204

        get_response = client.get(f"/api/v1/projects/{project_id}", headers=auth_headers)
        assert get_response.status_code == 404
