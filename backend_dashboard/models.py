from django.db import models

class Job(models.Model):
    name = models.CharField(max_length=255, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        indexes = [
            models.Index(fields=["-created_at", "-id"]),
            models.Index(fields=["-updated_at", "-id"]),
        ]

class JobStatus(models.Model):
    class StatusType(models.TextChoices):
        PENDING = "PENDING", "PENDING"
        RUNNING = "RUNNING", "RUNNING"
        COMPLETED = "COMPLETED", "COMPLETED"
        FAILED = "FAILED", "FAILED"

    job = models.ForeignKey(Job, on_delete=models.CASCADE)
    status_type = models.CharField(
        max_length=20,
        choices=StatusType.choices,
        default=StatusType.PENDING,
    )
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [
            models.Index(fields=["job", "-timestamp", "-id"]),
            models.Index(fields=["status_type"]),
        ]
