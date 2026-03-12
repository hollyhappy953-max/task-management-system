# tasks/serializers.py
from rest_framework import serializers
from .models import Task

class TaskSerializer(serializers.ModelSerializer):
    user = serializers.ReadOnlyField(source='user.username')  # make user read-only

    class Meta:
        model = Task
        fields = ['id', 'title', 'user', 'created_at']