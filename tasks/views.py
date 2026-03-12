from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from .models import Task
from .serializers import TaskSerializer


class TaskListCreateView(generics.ListCreateAPIView):
    """
    GET: List all tasks of the logged-in user
    POST: Create a new task for the logged-in user
    """
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    # Return tasks only for the logged-in user
    def get_queryset(self):
        return Task.objects.filter(user=self.request.user)

    # Set the user automatically when creating a task
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class TaskDeleteView(generics.DestroyAPIView):
    """
    DELETE: Delete a task by ID (only for authenticated users)
    """
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    # Only allow deleting your own tasks
    def get_queryset(self):
        return Task.objects.filter(user=self.request.user)