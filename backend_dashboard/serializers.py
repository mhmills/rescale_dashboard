from rest_framework import serializers
from .models import Job, JobStatus

class JobStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = JobStatus
        fields = ["id", "status_type", "timestamp"]

class JobSerializer(serializers.ModelSerializer):
    latest_status = serializers.SerializerMethodField()
    statuses = serializers.SerializerMethodField()

    class Meta:
        model = Job
        fields = ["id", "name", "created_at", "updated_at", "latest_status", "statuses"]

    def validate_name(self, value):
        name = value.strip()
        if not name:
            raise serializers.ValidationError("A job name is required.")
        existing_jobs = Job.objects.filter(name__iexact=name)
        if self.instance is not None:
            existing_jobs = existing_jobs.exclude(pk=self.instance.pk)
        if existing_jobs.exists():
            raise serializers.ValidationError("A job with this name already exists.")
        return name

    def get_latest_status(self, obj):
        latest = obj.jobstatus_set.order_by("-timestamp").first()
        return latest.status_type if latest else None

    def get_statuses(self, obj):
        statuses = obj.jobstatus_set.order_by("-timestamp", "-id")
        return JobStatusSerializer(statuses, many=True).data


class JobListSerializer(serializers.ModelSerializer):
    latest_status = serializers.CharField(read_only=True, allow_null=True)

    class Meta:
        model = Job
        fields = ["id", "name", "created_at", "updated_at", "latest_status"]