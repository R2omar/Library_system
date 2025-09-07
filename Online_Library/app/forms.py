from django import forms
from .models import Book, Useres

class BookForm(forms.ModelForm):
    class Meta:
        model = Book
        fields = ['title', 'author', 'category', 'image', 'description']
        widgets = {
            'title': forms.TextInput(attrs={'id': 'add-title', 'placeholder': 'Enter book title', 'required': True}),
            'author': forms.TextInput(attrs={'id': 'add-author', 'placeholder': 'Enter author name', 'required': True}),
            'category': forms.Select(attrs={'id': 'add-category', 'required': True}),
            'image': forms.ClearableFileInput(attrs={'id': 'imageUpload', 'accept': 'image/*', 'required': True}),
            'description': forms.Textarea(attrs={'id': 'add-description', 'rows': '2', 'placeholder': 'Enter book description', 'required': True}),
 }
class LoginForm(forms.Form):
    username = forms.CharField(max_length=150, label='Username')
    password = forms.CharField(widget=forms.PasswordInput, label='Password')


class SignupForm(forms.Form):
    username = forms.CharField(
        max_length=150,
        widget=forms.TextInput(attrs={
            'type': 'text',
            'id': 'username',
            'name': 'username',
            'placeholder': 'Username:',
            'required': True
        })
    )

    email = forms.EmailField(
        widget=forms.EmailInput(attrs={
            'id': 'email',
            'name': 'email',
            'placeholder': 'Email:',
            'required': True
        })
    )

    password = forms.CharField(
        widget=forms.PasswordInput(attrs={
            'id': 'password',
            'name': 'password',
            'placeholder': 'Password:',
            'required': True
        })
    )

    confirm_password = forms.CharField(
        widget=forms.PasswordInput(attrs={
            'id': 'confirm_password',
            'name': 'confirm_password',
            'placeholder': 'Confirm Password:',
            'required': True
        })
    )
    ROLE_CHOICES = [
    ('user', 'User'),
    ('admin', 'Admin'),
]
    role = forms.ChoiceField(
        choices=ROLE_CHOICES,
        widget=forms.Select(attrs={
            'id': 'role',
            'name': 'role',
            'required': True
        })
    )

    def clean(self):
        cleaned_data = super().clean()
        password = cleaned_data.get("password")
        confirm_password = cleaned_data.get("confirm_password")
        if len(password) < 8:
            raise forms.ValidationError("Password must be at least 8 characters long.")

        if password and confirm_password and password != confirm_password:
            raise forms.ValidationError("Passwords do not match.")
        return cleaned_data

    def clean_username(self):
        username = self.cleaned_data['username']
        if len(username) < 5 or len(username) > 15:
            raise forms.ValidationError("Username must be between 5 and 15 characters long.")
       
        from .models import Useres
        if Useres.objects.filter(username=username).exists():
            raise forms.ValidationError("This username is already taken.")
        return username

    def clean_email(self):
        email = self.cleaned_data['email']
        if not email.endswith("@gmail.com") or len(email) < 15:
            raise forms.ValidationError("Email must be at least 15 characters long and end with @gmail.com.")
        from .models import Useres
        if Useres.objects.filter(email=email).exists():
            raise forms.ValidationError("This email address is already in use.")
        return email
