import { Component, inject } from '@angular/core'; // We add inject
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../servicios/auth.service'; // Asegúrate que la ruta sea correcta

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [CommonModule, FormsModule], // NO necesitamos HttpClientModule aquí
  templateUrl: './registro.component.html',
  styleUrl: './registro.component.css'
})
export class RegistroComponent {

  // Datos del formulario
  nuevoUsuario = {
    Nombre: '',
    Email: '',
    Password: ''
  };

  error: string = '';

  // Inyectamos los servicios necesarios
  private authService = inject(AuthService);
  private router = inject(Router);

  // Función que se activa al dar click en "Crear cuenta"
  registrar(): void {
    // AGREGA ESTA LÍNEA AL PRINCIPIO:
    alert('¡El botón funciona! Intentando registrar...'); 
    
    console.log('Datos del formulario:', this.nuevoUsuario);
  
    if (!this.nuevoUsuario.Nombre || !this.nuevoUsuario.Email || !this.nuevoUsuario.Password) {
      alert('Faltan datos. Revisa el formulario.'); // CAMBIAMOS esto para que sea visible
      return;
    }
  
    // Llamada al Servicio
    this.authService.register(this.nuevoUsuario).subscribe({
      next: (respuesta) => {
        console.log('Registro exitoso:', respuesta);
        alert('¡Usuario creado con éxito!');
        this.router.navigate(['/inicio-s']); // Redirigir al login
      },
      error: (err) => {
        console.error('Error al registrar:', err);
        // Mostramos un mensaje amigable si falla
        this.error = 'Error al conectar con el servidor. Revisa que el backend esté prendido.';
      }
    });
  }
}