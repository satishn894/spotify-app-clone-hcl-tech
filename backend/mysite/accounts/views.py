import json

from django.contrib.auth import authenticate, login
from django.contrib.auth.models import User
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.shortcuts import get_object_or_404
from .models import Song, Playlist


def _get_json_body(request):
    try:
        return json.loads(request.body.decode('utf-8'))
    except Exception:
        return {}

@csrf_exempt
def signup(request):
    if request.method != 'POST':
        return JsonResponse({'success': False, 'error': 'Method not allowed'}, status=405)

    try:
        data = json.loads(request.body.decode('utf-8'))
        email = data.get('email', '').strip()
        password = data.get('password', '').strip()
        name = data.get('name', '').strip()
        username = email  # Use email as username

        if not all([email, password, name]):
            return JsonResponse({'success': False, 'error': 'All fields are required'}, status=400)

        if User.objects.filter(email=email).exists():
            return JsonResponse({'success': False, 'error': 'Email already exists'}, status=400)

        try:
            user = User.objects.create_user(
                username=username,
                email=email,
                first_name=name,
                password=password
            )
            return JsonResponse({
                'success': True,
                'user': {
                    'id': user.id,
                    'email': user.email,
                    'name': user.first_name
                }
            }, status=201)

        except Exception as e:
            print(f"Error creating user: {str(e)}")
            return JsonResponse({'success': False, 'error': 'Error creating user'}, status=500)

    except Exception as e:
        print(f"Unexpected error in signup: {str(e)}")
        return JsonResponse({'success': False, 'error': 'An error occurred during signup'}, status=500)


@csrf_exempt
def login_view(request):
    if request.method != 'POST':
        return JsonResponse({'success': False, 'error': 'Method not allowed'}, status=405)

    try:
        data = json.loads(request.body.decode('utf-8'))
        email = data.get('email', '').strip()
        password = data.get('password', '').strip()

        if not email or not password:
            return JsonResponse({'success': False, 'error': 'Email and password are required'}, status=400)

        # Try to get user by email
        try:
            user = User.objects.get(email=email)
            # Authenticate with the found username
            user = authenticate(request, username=user.username, password=password)
        except User.DoesNotExist:
            return JsonResponse({'success': False, 'error': 'Invalid email or password'}, status=400)

        if user is not None:
            if user.is_active:
                login(request, user)
                return JsonResponse({
                    'success': True,
                    'user': {
                        'id': user.id,
                        'email': user.email,
                        'name': user.first_name or user.email.split('@')[0]
                    }
                })
            else:
                return JsonResponse({'success': False, 'error': 'Account is disabled'}, status=403)
        else:
            return JsonResponse({'success': False, 'error': 'Invalid email or password'}, status=400)

    except Exception as e:
        print(f"Login error: {str(e)}")
        return JsonResponse({'success': False, 'error': 'An error occurred during login'}, status=500)

@csrf_exempt
def me(request):
    """Check if user is authenticated and return user info"""
    if not request.user.is_authenticated:
        return JsonResponse({
            'authenticated': False,
            'detail': 'Not authenticated'
        }, status=401)

    return JsonResponse({
        'authenticated': True,
        'id': request.user.id,
        'username': request.user.username,
        'email': request.user.email,
    })


@csrf_exempt
def create_song(request):
    """Create a new song"""
    if request.method != 'POST':
        return JsonResponse({'success': False, 'error': 'Method not allowed'}, status=405)

    try:
        data = json.loads(request.body.decode('utf-8'))
        title = data.get('title', '').strip()
        album = data.get('album', '').strip()
        artist = data.get('artist', '').strip()
        description = data.get('description', '').strip()
        duration = data.get('duration', '0:00').strip()
        image_url = data.get('image_url', '').strip()
        file_url = data.get('file_url', '').strip()

        if not title:
            return JsonResponse({'success': False, 'error': 'Title is required'}, status=400)

        song = Song.objects.create(
            title=title,
            album=album if album else None,
            artist=artist if artist else None,
            description=description if description else None,
            duration=duration,
            image_url=image_url if image_url else None,
            file_url=file_url if file_url else None,
            created_by=request.user if request.user.is_authenticated else None
        )

        return JsonResponse({
            'success': True,
            'song': {
                'id': song.id,
                'title': song.title,
                'album': song.album or '',
                'artist': song.artist or '',
                'description': song.description or '',
                'duration': song.duration,
                'image_url': song.image_url or '',
                'file_url': song.file_url or '',
            }
        }, status=201)

    except Exception as e:
        print(f"Error creating song: {str(e)}")
        return JsonResponse({'success': False, 'error': 'An error occurred while creating the song'}, status=500)


@csrf_exempt
def list_songs(request):
    """Get list of all songs"""
    if request.method != 'GET':
        return JsonResponse({'success': False, 'error': 'Method not allowed'}, status=405)

    try:
        songs = Song.objects.all().order_by('-created_at')
        songs_list = []
        for song in songs:
            songs_list.append({
                'id': song.id,
                'name': song.title,  # Using 'name' for compatibility with frontend
                'title': song.title,
                'album': song.album or '',
                'artist': song.artist or '',
                'desc': song.description or '',  # Using 'desc' for compatibility
                'description': song.description or '',
                'duration': song.duration,
                'image': song.image_url or '',  # Using 'image' for compatibility
                'image_url': song.image_url or '',
                'file': song.file_url or '',  # Using 'file' for compatibility
                'file_url': song.file_url or '',
            })
        
        return JsonResponse({
            'success': True,
            'songs': songs_list
        })

    except Exception as e:
        print(f"Error listing songs: {str(e)}")
        return JsonResponse({'success': False, 'error': 'An error occurred while fetching songs'}, status=500)


@csrf_exempt
def create_playlist(request):
    """Create a new playlist"""
    if request.method != 'POST':
        return JsonResponse({'success': False, 'error': 'Method not allowed'}, status=405)

    if not request.user.is_authenticated:
        return JsonResponse({'success': False, 'error': 'Authentication required'}, status=401)

    try:
        data = json.loads(request.body.decode('utf-8'))
        name = data.get('name', '').strip()

        if not name:
            return JsonResponse({'success': False, 'error': 'Playlist name is required'}, status=400)

        playlist = Playlist.objects.create(
            name=name,
            created_by=request.user
        )

        return JsonResponse({
            'success': True,
            'playlist': {
                'id': playlist.id,
                'name': playlist.name,
                'songs': []
            }
        }, status=201)

    except Exception as e:
        print(f"Error creating playlist: {str(e)}")
        return JsonResponse({'success': False, 'error': 'An error occurred while creating the playlist'}, status=500)


@csrf_exempt
def list_playlists(request):
    """Get list of all playlists for the authenticated user"""
    if request.method != 'GET':
        return JsonResponse({'success': False, 'error': 'Method not allowed'}, status=405)

    if not request.user.is_authenticated:
        return JsonResponse({'success': False, 'error': 'Authentication required'}, status=401)

    try:
        playlists = Playlist.objects.filter(created_by=request.user).order_by('-created_at')
        playlists_list = []
        for playlist in playlists:
            songs_ids = list(playlist.songs.values_list('id', flat=True))
            playlists_list.append({
                'id': playlist.id,
                'name': playlist.name,
                'songs': songs_ids
            })
        
        return JsonResponse({
            'success': True,
            'playlists': playlists_list
        })

    except Exception as e:
        print(f"Error listing playlists: {str(e)}")
        return JsonResponse({'success': False, 'error': 'An error occurred while fetching playlists'}, status=500)


@csrf_exempt
def get_playlist(request, playlist_id):
    """Get a specific playlist with its songs"""
    if request.method != 'GET':
        return JsonResponse({'success': False, 'error': 'Method not allowed'}, status=405)

    if not request.user.is_authenticated:
        return JsonResponse({'success': False, 'error': 'Authentication required'}, status=401)

    try:
        playlist = get_object_or_404(Playlist, id=playlist_id, created_by=request.user)
        songs = playlist.songs.all()
        songs_list = []
        for song in songs:
            songs_list.append({
                'id': song.id,
                'name': song.title,
                'title': song.title,
                'album': song.album or '',
                'artist': song.artist or '',
                'desc': song.description or '',
                'description': song.description or '',
                'duration': song.duration,
                'image': song.image_url or '',
                'image_url': song.image_url or '',
                'file': song.file_url or '',
                'file_url': song.file_url or '',
            })
        
        return JsonResponse({
            'success': True,
            'playlist': {
                'id': playlist.id,
                'name': playlist.name,
                'songs': songs_list
            }
        })

    except Exception as e:
        print(f"Error getting playlist: {str(e)}")
        return JsonResponse({'success': False, 'error': 'An error occurred while fetching the playlist'}, status=500)


@csrf_exempt
def add_song_to_playlist(request, playlist_id):
    """Add a song to a playlist"""
    if request.method != 'POST':
        return JsonResponse({'success': False, 'error': 'Method not allowed'}, status=405)

    if not request.user.is_authenticated:
        return JsonResponse({'success': False, 'error': 'Authentication required'}, status=401)

    try:
        data = json.loads(request.body.decode('utf-8'))
        song_id = data.get('song_id')

        if not song_id:
            return JsonResponse({'success': False, 'error': 'Song ID is required'}, status=400)

        playlist = get_object_or_404(Playlist, id=playlist_id, created_by=request.user)
        song = get_object_or_404(Song, id=song_id)

        if song not in playlist.songs.all():
            playlist.songs.add(song)

        return JsonResponse({
            'success': True,
            'message': 'Song added to playlist'
        })

    except Exception as e:
        print(f"Error adding song to playlist: {str(e)}")
        return JsonResponse({'success': False, 'error': 'An error occurred while adding the song'}, status=500)


@csrf_exempt
def remove_song_from_playlist(request, playlist_id):
    """Remove a song from a playlist"""
    if request.method != 'POST':
        return JsonResponse({'success': False, 'error': 'Method not allowed'}, status=405)

    if not request.user.is_authenticated:
        return JsonResponse({'success': False, 'error': 'Authentication required'}, status=401)

    try:
        data = json.loads(request.body.decode('utf-8'))
        song_id = data.get('song_id')

        if not song_id:
            return JsonResponse({'success': False, 'error': 'Song ID is required'}, status=400)

        playlist = get_object_or_404(Playlist, id=playlist_id, created_by=request.user)
        song = get_object_or_404(Song, id=song_id)

        playlist.songs.remove(song)

        return JsonResponse({
            'success': True,
            'message': 'Song removed from playlist'
        })

    except Exception as e:
        print(f"Error removing song from playlist: {str(e)}")
        return JsonResponse({'success': False, 'error': 'An error occurred while removing the song'}, status=500)


@csrf_exempt
def delete_playlist(request, playlist_id):
    """Delete a playlist"""
    if request.method != 'DELETE':
        return JsonResponse({'success': False, 'error': 'Method not allowed'}, status=405)

    if not request.user.is_authenticated:
        return JsonResponse({'success': False, 'error': 'Authentication required'}, status=401)

    try:
        playlist = get_object_or_404(Playlist, id=playlist_id, created_by=request.user)
        playlist.delete()

        return JsonResponse({
            'success': True,
            'message': 'Playlist deleted'
        })

    except Exception as e:
        print(f"Error deleting playlist: {str(e)}")
        return JsonResponse({'success': False, 'error': 'An error occurred while deleting the playlist'}, status=500)


@csrf_exempt
def delete_song(request, song_id):
    """Delete a song"""
    if request.method != 'DELETE':
        return JsonResponse({'success': False, 'error': 'Method not allowed'}, status=405)

    if not request.user.is_authenticated:
        return JsonResponse({'success': False, 'error': 'Authentication required'}, status=401)

    try:
        song = get_object_or_404(Song, id=song_id)
        # Optional: Only allow users to delete their own songs
        # if song.created_by and song.created_by != request.user:
        #     return JsonResponse({'success': False, 'error': 'You can only delete your own songs'}, status=403)
        
        song.delete()

        return JsonResponse({
            'success': True,
            'message': 'Song deleted'
        })

    except Exception as e:
        print(f"Error deleting song: {str(e)}")
        return JsonResponse({'success': False, 'error': 'An error occurred while deleting the song'}, status=500)


