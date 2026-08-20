# import json
# import django.http as http
# from backend_dashboard.models import Job, JobStatus
from rest_framework import viewsets, status
from rest_framework.response import Response
from django.db.models import OuterRef, Subquery
from .models import Job, JobStatus
from .serializers import JobListSerializer, JobSerializer, JobStatusSerializer
from .pagination import JobPagination

class JobViewSet(viewsets.ModelViewSet):
    latest_status_query = JobStatus.objects.filter(
        job=OuterRef("pk"),
    ).order_by("-timestamp", "-id").values("status_type")[:1]
    serializer_class = JobSerializer
    pagination_class = JobPagination

    def get_queryset(self):
        queryset = Job.objects.annotate(
            latest_status=Subquery(self.latest_status_query),
        )

        statuses = [
            value.strip().upper()
            for value in self.request.query_params.get("status", "").split(",")
            if value.strip()
        ]
        valid_statuses = {choice.value for choice in JobStatus.StatusType}
        statuses = [value for value in statuses if value in valid_statuses]
        if statuses:
            queryset = queryset.filter(latest_status__in=statuses)

        ordering = self.request.query_params.get("ordering", "-created_at")
        ordering_fields = {
            "name": "name",
            "-name": "-name",
            "created_at": "created_at",
            "-created_at": "-created_at",
            "updated_at": "updated_at",
            "-updated_at": "-updated_at",
        }
        queryset = queryset.order_by(
            ordering_fields.get(ordering, "-created_at"),
            "-id",
        )
        return queryset

    def get_serializer_class(self):
        if self.action == "list":
            return JobListSerializer
        return JobSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        job = serializer.save()

        status_type = request.data.get('status_type', JobStatus.StatusType.PENDING)
        JobStatus.objects.create(job=job, status_type=status_type)

        response = self.get_serializer(job)
        return Response(response.data, status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)

        status_type = request.data.get('status_type')
        latest = instance.jobstatus_set.order_by('-timestamp', '-id').first()
        same_status_only = (
            status_type is not None
            and latest is not None
            and status_type == latest.status_type
            and set(request.data) == {'status_type'}
        )

        job = instance if same_status_only else serializer.save()
        if status_type is None:
            status_type = latest.status_type if latest else JobStatus.StatusType.PENDING

        if latest is None or status_type != latest.status_type:
            JobStatus.objects.create(job=job, status_type=status_type)

        response = self.get_serializer(job)
        return Response(response.data)

    def partial_update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        return self.update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        self.perform_destroy(instance)
        return Response(status=status.HTTP_204_NO_CONTENT)

# def list_or_create(request: http.HttpRequest) -> http.HttpResponse:
#     match request.method:
#         case "GET":
#             return list_jobs()
#         case "POST":
#             return create_job(request)
#     return http.HttpResponse(status=405) # Method Not Allowed

# def list_jobs() -> http.HttpResponse:
#     jobs = Job.objects.all()
#     return http.JsonResponse(jobs.values(), safe=False)
#     # return http.HttpResponse(status=200)

# def update_or_delete(request: http.HttpRequest, id: str) -> http.HttpResponse:
#     match request.method:
#         case 'PATCH':
#             return update_job(request, id)
#         case 'DELETE':
#             return delete_job(request, id)
#     return http.HttpResponse(status=405) # Method Not Allowed

# def create_job(request: http.HttpRequest) -> http.HttpResponse:
#     try:
#         body = json.loads(request.body)
#         name = body.get("name")
#         if not name:
#             return http.JsonResponse({"error": "name is required"}, status=400)
#         Job.objects.create(name=name)
#         return http.HttpResponse(status=201)
#     except json.JSONDecodeError:
#         return http.JsonResponse({"error": "Invalid JSON"}, status=400)

# def update_job(request: http.HttpRequest, id: str) -> http.HttpResponse:
#     job = Job.objects.get(id=id)
#     JobStatus.objects.create(job=job, status_type=request.POST.get('status_type'))
#     return http.HttpResponse(status=200)

# def delete_job(request: http.HttpRequest, id: str) -> http.HttpResponse:
#     Job.objects.get(id=id).delete()
#     return http.HttpResponse(status=200)