import { CommonModule } from '@angular/common';
import { Component, ElementRef, Renderer2, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-contacto',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './contacto.component.html',
  styleUrls: ['./contacto.component.css']   // <- corregido (plural)
})
export class ContactoComponent {
  registroForm: FormGroup;

  // Referencia al botón del template
  @ViewChild('submitBtn', { static: false }) submitBtn!: ElementRef<HTMLButtonElement>;

  constructor(private MiFormulario: FormBuilder, private renderer: Renderer2) {
    this.registroForm = MiFormulario.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      numero: ['', [Validators.required, Validators.min(9)]],
      mensaje: ['', [Validators.required]]
    });
  }

  get nombreA() {
    return this.registroForm.get('nombre') as FormControl;
  }

  get emailA() {
    return this.registroForm.get('email') as FormControl;
  }

  get telA() {
    return this.registroForm.get('numero') as FormControl;
  }

  get mensaJ() {
    return this.registroForm.get('mensaje') as FormControl;
  }

  // Método llamado desde el template (ngSubmit)
  onSubmit() {
    // Si no validamos, mostramos alerta y salimos
    if (!this.registroForm.valid) {
      alert('Formulario no válido');
      return;
    }

    // Añadimos clase 'sending' al botón
    if (this.submitBtn) {
      this.renderer.addClass(this.submitBtn.nativeElement, 'sending');
      // deshabilitar mientras "envía"
      this.renderer.setProperty(this.submitBtn.nativeElement, 'disabled', true);
    }

    // Simulamos envío (reemplazar por llamada HTTP si corresponde)
    setTimeout(() => {
      // tu lógica original
      console.log(this.registroForm.value);
      alert('Formulario enviado con éxito');

      // animación success
      if (this.submitBtn) {
        this.renderer.removeClass(this.submitBtn.nativeElement, 'sending');
        this.renderer.addClass(this.submitBtn.nativeElement, 'sent');

        // quitar 'sent' y habilitar de nuevo pasado un tiempo
        setTimeout(() => {
          if (this.submitBtn) {
            this.renderer.removeClass(this.submitBtn.nativeElement, 'sent');
            this.renderer.setProperty(this.submitBtn.nativeElement, 'disabled', false);
          }
        }, 1400);
      }

      // si querés limpiar el formulario:
      // this.registroForm.reset();

    }, 1400);
  }

  // Para compatibilidad si en algún HTML quedó (ngSubmit)="onSumit()"
  // mantenemos el método con el nombre mal escrito que llama al correcto.
  onSumit() {
    {
      if (this.registroForm.valid) {
        console.log(this.registroForm.value);
        alert("formulario enviado con exito");
      } else {
        alert("formulario no valido");
      }
    }

  }
}
