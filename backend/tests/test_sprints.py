import pytest


@pytest.fixture
def project(client, auth_headers):
    response = client.post(
        "/api/v1/projects/",
        json={"name": "Test Project", "key": "TP"},
        headers=auth_headers,
    )
    return response.json()


class TestSprints:
    def test_create_sprint(self, client, auth_headers, project):
        response = client.post(
            f"/api/v1/projects/{project['id']}/sprints/",
            json={"name": "Sprint 1", "goal": "Complete feature A"},
            headers=auth_headers,
        )
        assert response.status_code == 201
        data = response.json()
        assert data["name"] == "Sprint 1"
        assert data["goal"] == "Complete feature A"
        assert data["status"] == "planning"
        assert data["project_id"] == project["id"]

    def test_list_sprints(self, client, auth_headers, project):
        client.post(
            f"/api/v1/projects/{project['id']}/sprints/",
            json={"name": "Sprint 1"},
            headers=auth_headers,
        )
        client.post(
            f"/api/v1/projects/{project['id']}/sprints/",
            json={"name": "Sprint 2"},
            headers=auth_headers,
        )
        response = client.get(
            f"/api/v1/projects/{project['id']}/sprints/",
            headers=auth_headers,
        )
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 2

    def test_get_sprint(self, client, auth_headers, project):
        create_response = client.post(
            f"/api/v1/projects/{project['id']}/sprints/",
            json={"name": "Sprint 1"},
            headers=auth_headers,
        )
        sprint_id = create_response.json()["id"]

        response = client.get(
            f"/api/v1/projects/{project['id']}/sprints/{sprint_id}",
            headers=auth_headers,
        )
        assert response.status_code == 200
        assert response.json()["name"] == "Sprint 1"

    def test_update_sprint(self, client, auth_headers, project):
        create_response = client.post(
            f"/api/v1/projects/{project['id']}/sprints/",
            json={"name": "Sprint 1", "goal": "Initial goal"},
            headers=auth_headers,
        )
        sprint_id = create_response.json()["id"]

        response = client.put(
            f"/api/v1/projects/{project['id']}/sprints/{sprint_id}",
            json={"name": "Sprint 1 Updated", "goal": "New goal"},
            headers=auth_headers,
        )
        assert response.status_code == 200
        data = response.json()
        assert data["name"] == "Sprint 1 Updated"
        assert data["goal"] == "New goal"

    def test_update_sprint_status(self, client, auth_headers, project):
        create_response = client.post(
            f"/api/v1/projects/{project['id']}/sprints/",
            json={"name": "Sprint 1"},
            headers=auth_headers,
        )
        sprint_id = create_response.json()["id"]

        response = client.put(
            f"/api/v1/projects/{project['id']}/sprints/{sprint_id}/status",
            json={"status": "active"},
            headers=auth_headers,
        )
        assert response.status_code == 200
        assert response.json()["status"] == "active"

    def test_delete_sprint(self, client, auth_headers, project):
        create_response = client.post(
            f"/api/v1/projects/{project['id']}/sprints/",
            json={"name": "Sprint 1"},
            headers=auth_headers,
        )
        sprint_id = create_response.json()["id"]

        response = client.delete(
            f"/api/v1/projects/{project['id']}/sprints/{sprint_id}",
            headers=auth_headers,
        )
        assert response.status_code == 204
