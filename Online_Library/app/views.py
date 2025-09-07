from django.shortcuts import render, get_object_or_404, redirect
from .models import Book, Borrowed_Books, Useres
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.utils import timezone
from django.contrib.auth.decorators import login_required
from django.contrib.auth import login, authenticate
from datetime import date, timedelta 
from django.shortcuts import render, redirect
from django.contrib.auth import authenticate, login
from .forms import LoginForm
from django.contrib import messages
from django.shortcuts import render, redirect
from .forms import SignupForm
from .models import Useres
from django.contrib import messages
from django.contrib.auth.hashers import make_password
from django.http import HttpResponseRedirect, JsonResponse
from django.contrib.auth.decorators import user_passes_test
from .models import Book, Borrowed_Books, Category 
from django import forms
from .forms import BookForm
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required, user_passes_test
from django.db.models import Q
from django.contrib.auth.hashers import check_password
from django.conf import settings
from django.template.loader import render_to_string


def signup(request):
    
    if request.method == 'POST':
        form = SignupForm(request.POST)
        if form.is_valid():
            username = form.cleaned_data['username']
            email = form.cleaned_data['email']
            password = form.cleaned_data['password']
            role = form.cleaned_data['role']
            is_admin = (role == 'admin')
           
            user = Useres(username=username, email=email, password=password, is_admin=is_admin)
            user.save()
            messages.success(request, 'Account created successfully! You can now log in.')
            return redirect('login1')  # Redirect to your login page (you'll need to create this URL)
        else:
            print(f"Logged in user ID")
            return render(request, 'Pages/signup.html', {'form': form})
    else:
        form = SignupForm()
        return render(request, 'Pages/signup.html', {'form': form})
def login_view(request):
    if request.method == 'POST':
        form = LoginForm(request.POST)
        if form.is_valid():
            
            username = form.cleaned_data['username']
            password = form.cleaned_data['password']
            try:
                for user in Useres.objects.all() :
                    user.is_authenticated = False
                    user.save()

                user = Useres.objects.get(username=username,password=password)
                if user:
                    print(f"Logged in user ID: ")
                    user.is_authenticated = True
                    user.save()
                    messages.success(request, f'Logged in as {username}.')

                    return redirect('book_list')  # Redirect to your book list page
                else:
                    messages.error(request, 'Invalid username or password.')
            except Useres.DoesNotExist:
                messages.error(request, 'Invalid username or password.')
        return render(request, 'Pages/login.html', {'form': form})
    else:
        
        form = LoginForm()
    return render(request, 'Pages/login.html', {'form': form})
def borrow_book(request, book_id, user_id):
    book = get_object_or_404(Book, pk=book_id)
    user = get_object_or_404(Useres, pk=user_id, is_authenticated=True)  # The logged-in user
    if request.method != "POST":
        return JsonResponse({'status': 'error', 'message': 'Invalid request method'})

    if user.id != int(user_id):
        return JsonResponse({'status': 'error', 'message': 'Unauthorized action'})
    print(f"Attempting to borrow book ID: {book_id}")
    print(f"Logged in user ID: {user_id}")
    
    if user.is_admin:
        return JsonResponse({'status': 'error', 'message': 'You do not have permission to borrow books.'})

    if not book.isAvailable:
        return JsonResponse({'status': 'error', 'message': 'This book is currently unavailable.'})

    try:
        already_borrowed = Borrowed_Books.objects.filter(user=user, book=book, returned_date__isnull=True).exists()
        if already_borrowed:
            return JsonResponse({'status': 'error', 'message': f"You have already borrowed '{book.title}'."})

        Borrowed_Books.objects.create(user=user, book=book, borrow_date=timezone.now())
        book.isAvailable = False
        book.save()

        return JsonResponse({'status': 'success', 'message': f"You have successfully borrowed '{book.title}'."})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': f"Error borrowing book: {e}"})
    
def nav_view(request):
    authenticated_non_admin_users = Useres.objects.filter(is_admin=False, is_authenticated=True)
    admines = Useres.objects.filter(is_admin=True, is_authenticated=True)
    authenticated_user = authenticated_non_admin_users.first() if authenticated_non_admin_users.exists() else None
    authenticated_admin = admines.first() if admines.exists() else None

    if authenticated_admin:
        print(f"Admin user detected: {authenticated_admin.username}")
        return render(request, 'navbar_admin.html')
    elif authenticated_user:
        print(f"Regular user detected: {authenticated_user.username}")
        return render(request, 'navbar_user.html')
    else:
        print(f"Guest user detected")
        return render(request, 'navbar_guest.html')


def featured_books(request):
    
    return render(request, 'Pages/featured_book_section.html')


def return_book(request, book_id, user_id):
    authenticated_non_admin_users = Useres.objects.filter(is_admin=False, is_authenticated=True)
    authenticated_user = authenticated_non_admin_users.first() if authenticated_non_admin_users.exists() else None
    
    print(f"Attempting to return book ID: {book_id}")
    print(f"Logged in user ID: {authenticated_user.id if authenticated_user else 'None'}")
    print(f"User ID from URL: {request.user.id}")
    book = get_object_or_404(Book, pk=book_id)
    user = get_object_or_404(Useres, pk=authenticated_user.id) # Using request.user.id
    try:
        borrowed_book = Borrowed_Books.objects.get(user=user, book=book, returned_date__isnull=True) #Gets the current borrowing
        borrowed_book.returned_date = timezone.now()
        borrowed_book.delete()
        book.isAvailable = True
        book.save()
        # You can include 'authenticated_user' in the JsonResponse if needed by your client-side logic
        return JsonResponse({'status': 'success', 'message': f"You have returned '{book.title}'.", 'redirect': '/my-borrowed/', 'user_id': authenticated_user.id if authenticated_user else None})
    except Borrowed_Books.DoesNotExist:
        return JsonResponse({'status': 'error', 'message': "You have not borrowed this book.", 'user_id': authenticated_user.id if authenticated_user else None})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': f"Error returning book: {e}", 'user_id': authenticated_user.id if authenticated_user else None})


def user_borrowed_books(request):
    """Displays the books the current user has borrowed"""
    authenticated_non_admin_users = Useres.objects.filter(is_admin=False, is_authenticated=True)
    authenticated_user = authenticated_non_admin_users.first() if authenticated_non_admin_users.exists() else None
    user = get_object_or_404(Useres, pk=authenticated_user.id)
    borrowed_books = Borrowed_Books.objects.filter(user=user)
    return render(request, 'Pages/borrowed_books.html', {'borrowed_books': borrowed_books , 'authenticated_user': authenticated_user})

def is_admin(user):

    return user and user.is_authenticated and user.is_admin


def admin_dashboard(request):
    total_books = Book.objects.count()
    borrowed_books = Book.objects.filter(isAvailable=False).count()
    available_books = total_books - borrowed_books
    
    context = {
        'total_books': total_books,
        'borrowed_books': borrowed_books,
        'available_books': available_books,
    }
    return render(request, 'Pages/admin_dashboard.html', context)


def logout1view(request):
    for user in Useres.objects.all() :
                    user.is_authenticated = False
                    user.save()
    return redirect('home')

def pagehome(request):
    return render(request, 'Pages/HomePage.html')

def add_book(request):
    if request.method == 'POST':
        form = BookForm(request.POST, request.FILES)
        if form.is_valid():
            form.save()
            messages.success(request, "Book added successfully!")
            return redirect('add_book') 
    else:
        form = BookForm()

    return render(request, 'Pages/add_book.html', {'form': form})

def admin_books(request):
    books = Book.objects.all()
    categories = Category.objects.all()
    if request.method == "POST":
        # Handle book updates
        if 'update_book' in request.POST:
            book_id = request.POST.get('book_id')
            book = get_object_or_404(Book, pk=book_id)
            form = BookForm(request.POST, request.FILES, instance=book)
            if form.is_valid():
                book = form.save(commit=False)
                book.isAvailable = request.POST.get('isAvailable') == 'True'
                form.save()
                return redirect('admin_books')
        
        # Handle book deletion
        elif 'delete_book' in request.POST:
            book_id = request.POST.get('book_id')
            book = get_object_or_404(Book, pk=book_id)
            book.delete()
            return redirect('admin_books')

    return render(request, 'Pages/admin_books.html', {'categories': categories,'books': books,})


    """Displays the books the current user has borrowed"""
    authenticated_non_admin_users = Useres.objects.filter(is_admin=False, is_authenticated=True)
    authenticated_user = authenticated_non_admin_users.first() if authenticated_non_admin_users.exists() else None
    borrowed_books = Borrowed_Books.objects.filter(user=authenticated_user) # Get books borrowed by the LOGGED IN user
    return render(request, 'Pages/borrowed_books.html', {'borrowed_books': borrowed_books, 'authenticated_user': authenticated_user, 'today': date.today()})

def book_list(request):
    """Displays the list of available and not available books, with search (supports AJAX)."""
    authenticated_non_admin_users = Useres.objects.filter( is_authenticated=True)
    authenticated_user = authenticated_non_admin_users.first() if authenticated_non_admin_users.exists() else None

    books = Book.objects.all()

    query = request.GET.get('query','')
    filter_type = request.GET.get('filter', 'title')
    if query:
        if filter_type == 'title':
            books = books.filter(title__icontains=query)
        elif filter_type == 'author':
            books = books.filter(author__icontains=query)
        elif filter_type == 'category':
            books = books.filter(category__name__icontains=query)
        elif filter_type == 'all':
             pass 

    available_books = books.filter(isAvailable=True)
    not_available_books = books.filter(isAvailable=False)

    is_ajax = request.META.get('HTTP_X_REQUESTED_WITH') == 'XMLHttpRequest'

    if is_ajax:
        # Render only the snippets for the books containers
        available_html = render_to_string('Pages/available_books_snippet.html', {'available_books': available_books, 'authenticated_user': authenticated_user}, request=request)
        not_available_html = render_to_string('Pages/not_available_books_snippet.html', {'not_available_books': not_available_books, 'authenticated_user': authenticated_user}, request=request)

        return JsonResponse({
            'status': 'success',
            'available_html': available_html,
            'not_available_html': not_available_html,
            'query': query,
            'filter_type': filter_type,
        })

    categories = Category.objects.all() 

    context = {
        'available_books': available_books,
        'not_available_books': not_available_books,
        'query': query,
        'filter_type': filter_type,
        'categories': categories, 
        'authenticated_user': authenticated_user
    }

    return render(request, 'Pages/books.html', context)

def book_detail(request, book_id ):
    authenticated_non_admin_users = Useres.objects.filter( is_authenticated=True)
    authenticated_user = authenticated_non_admin_users.first() if authenticated_non_admin_users.exists() else None
    book = get_object_or_404(Book, pk=book_id)
    context = {
        'book': book,
        'authenticated_user': authenticated_user
    }
    return render(request, 'Pages/book_details.html', context)
