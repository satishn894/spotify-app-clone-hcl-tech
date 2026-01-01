from django.db import models
from django.contrib.auth.models import User


class UserProfile(models.Model):
    """
    Optional extra data for a user.
    For now we just keep a created_at field so you can
    see something in the database besides the auth_user table.
    """

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return f'Profile<{self.user.username}>'


class Song(models.Model):
    """
    Model to store song information
    """
    title = models.CharField(max_length=200)
    album = models.CharField(max_length=200, blank=True, null=True)
    artist = models.CharField(max_length=200, blank=True, null=True)
    description = models.TextField(blank=True, null=True)
    duration = models.CharField(max_length=10, default="0:00")
    image_url = models.URLField(blank=True, null=True)
    file_url = models.URLField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)

    def __str__(self) -> str:
        return f'{self.title} - {self.album or "Unknown Album"}'


class Playlist(models.Model):
    """
    Model to store user playlists
    """
    name = models.CharField(max_length=200)
    created_at = models.DateTimeField(auto_now_add=True)
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='playlists')
    songs = models.ManyToManyField(Song, related_name='playlists', blank=True)

    def __str__(self) -> str:
        return f'{self.name} - {self.created_by.username}'


