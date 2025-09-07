from django.urls import path
from . import views

urlpatterns = [
    path('', views.pagehome, name='home'),
    path('signup/', views.signup, name='signup'),
    path('login1/', views.login_view, name='login1'),
    path('logout1/', views.logout1view, name='logout1'),
    path('nav/', views.nav_view, name='nav1'),
    path('books/', views.book_list, name='book_list'),
    path('books/<int:book_id>/', views.book_detail, name='book_detail'),
    path('borrow/<int:book_id>/<int:user_id>/', views.borrow_book, name='borrow_book'),
    path('return_book/<int:book_id>/<int:user_id>/', views.return_book, name='return_book'),
    path('my-borrowed/', views.user_borrowed_books, name='user_borrowed_books'),
    path('Adashboard/', views.admin_dashboard, name='admin_dashboard'),
    path('Abooks/', views.admin_books, name='admin_books'),
    path('Abooks/add/', views.add_book, name='add_book'),
    path('featured/', views.featured_books, name='featured_books'),
]
