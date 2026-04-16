import pytest


@pytest.fixture
def project(client, auth_headers):
    response = client.post(
        "/api/v1/projects/",
        json={"name": "Test Project", "key": "TP"},
        headers=auth_headers,
    )
    return response.json()


@pytest.fixture
def sprint(client, auth_headers, project):
    response = client.post(
        f"/api/v1/projects/{project['id']}/sprints/",
        json={"name": "Sprint 1"},
        headers=auth_headers,
    )
    return response.json()


class TestTasks:
    def test_create_task(self, client, auth_headers, project):
        response = client.post(
            f"/api/v1/projects/{project['id']}/tasks/",
            json={
                "title": "Implement feature",
                "description": "Build the feature",
                "task_type": "task",
                "priority": "high",
            },
            headers=auth_headers,
        )
        assert response.status_code == 201
        data = response.json()
        assert data["title"] == "Implement feature"
        assert data["status"] == "todo"
        assert data["priority"] == "high"

    def test_create_task_with_sprint(self, client, auth_headers, project, sprint):
        response = client.post(
            f"/api/v1/projects/{project['id']}/tasks/",
            json={
                "title": "Sprint task",
                "sprint_id": sprint["id"],
            },
            headers=auth_headers,
        )
        assert response.status_code == 201
        data = response.json()
        assert data["sprint_id"] == sprint["id"]

    def test_list_tasks(self, client, auth_headers, project):
        client.post(
            f"/api/v1/projects/{project['id']}/tasks/",
            json={"title": "Task 1"},
            headers=auth_headers,
        )
        client.post(
            f"/api/v1/projects/{project['id']}/tasks/",
            json={"title": "Task 2"},
            headers=auth_headers,
        )
        response = client.get(
            f"/api/v1/projects/{project['id']}/tasks/",
            headers=auth_headers,
        )
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 2

    def test_list_tasks_by_sprint(self, client, auth_headers, project, sprint):
        client.post(
            f"/api/v1/projects/{project['id']}/tasks/",
            json={"title": "Sprint Task", "sprint_id": sprint["id"]},
            headers=auth_headers,
        )
        client.post(
            f"/api/v1/projects/{project['id']}/tasks/",
            json={"title": "Backlog Task"},
            headers=auth_headers,
        )
        response = client.get(
            f"/api/v1/projects/{project['id']}/tasks/?sprint_id={sprint['id']}",
            headers=auth_headers,
        )
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 1
        assert data[0]["title"] == "Sprint Task"

    def test_get_task(self, client, auth_headers, project):
        create_response = client.post(
            f"/api/v1/projects/{project['id']}/tasks/",
            json={"title": "My Task"},
            headers=auth_headers,
        )
        task_id = create_response.json()["id"]

        response = client.get(
            f"/api/v1/projects/{project['id']}/tasks/{task_id}",
            headers=auth_headers,
        )
        assert response.status_code == 200
        assert response.json()["title"] == "My Task"

    def test_update_task(self, client, auth_headers, project):
        create_response = client.post(
            f"/api/v1/projects/{project['id']}/tasks/",
            json={"title": "Original Title"},
            headers=auth_headers,
        )
        task_id = create_response.json()["id"]

        response = client.put(
            f"/api/v1/projects/{project['id']}/tasks/{task_id}",
            json={"title": "Updated Title", "priority": "critical"},
            headers=auth_headers,
        )
        assert response.status_code == 200
        data = response.json()
        assert data["title"] == "Updated Title"
        assert data["priority"] == "critical"

    def test_update_task_status(self, client, auth_headers, project):
        create_response = client.post(
            f"/api/v1/projects/{project['id']}/tasks/",
            json={"title": "My Task"},
            headers=auth_headers,
        )
        task_id = create_response.json()["id"]

        response = client.put(
            f"/api/v1/projects/{project['id']}/tasks/{task_id}/status",
            json={"status": "in_progress"},
            headers=auth_headers,
        )
        assert response.status_code == 200
        assert response.json()["status"] == "in_progress"

    def test_delete_task(self, client, auth_headers, project):
        create_response = client.post(
            f"/api/v1/projects/{project['id']}/tasks/",
            json={"title": "To Delete"},
            headers=auth_headers,
        )
        task_id = create_response.json()["id"]

        response = client.delete(
            f"/api/v1/projects/{project['id']}/tasks/{task_id}",
            headers=auth_headers,
        )
        assert response.status_code == 204

    def test_create_task_with_assignee(self, client, auth_headers, project):
        response = client.post(
            f"/api/v1/projects/{project['id']}/tasks/",
            json={
                "title": "Assigned Task",
                "assignee_id": 1,
            },
            headers=auth_headers,
        )
        assert response.status_code == 201
        data = response.json()
        assert data["title"] == "Assigned Task"
        assert data["assignee_id"] == 1

    def test_update_task_assignee(self, client, auth_headers, project):
        create_response = client.post(
            f"/api/v1/projects/{project['id']}/tasks/",
            json={"title": "Unassigned Task"},
            headers=auth_headers,
        )
        task_id = create_response.json()["id"]
        assert create_response.json()["assignee_id"] is None

        response = client.put(
            f"/api/v1/projects/{project['id']}/tasks/{task_id}",
            json={"assignee_id": 1},
            headers=auth_headers,
        )
        assert response.status_code == 200
        assert response.json()["assignee_id"] == 1
