from django.urls import path
from . import views

urlpatterns = [
    path('signup/', views.signup, name='signup'),
    path('login/', views.login_view, name='login'),
    path('me/', views.me, name='me'),
    path('songs/', views.list_songs, name='list_songs'),
    path('songs/create/', views.create_song, name='create_song'),
    path('songs/<int:song_id>/delete/', views.delete_song, name='delete_song'),
    path('playlists/', views.list_playlists, name='list_playlists'),
    path('playlists/create/', views.create_playlist, name='create_playlist'),
    path('playlists/<int:playlist_id>/', views.get_playlist, name='get_playlist'),
    path('playlists/<int:playlist_id>/add-song/', views.add_song_to_playlist, name='add_song_to_playlist'),
    path('playlists/<int:playlist_id>/remove-song/', views.remove_song_from_playlist, name='remove_song_from_playlist'),
    path('playlists/<int:playlist_id>/delete/', views.delete_playlist, name='delete_playlist'),
]