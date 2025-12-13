import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProductService } from '../../servicios/product.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit {

  productos: any[] = [];
  formulario!: FormGroup;

  editando = false;
  productoActual: any = null;

  imagenPrevia: string | null = null;
  archivoImagen: File | null = null;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService
  ) {}

  ngOnInit(): void {
    this.formulario = this.fb.group({
      nombre: ['', Validators.required],
      descripcion: ['', Validators.required],
      precio: [0, Validators.required],
      cantidad: [0, Validators.required],
      categoria: ['', Validators.required],
      marca: ['', Validators.required],
      disponibilidad: [true]
    });

    this.cargarProductos();
  }

  cargarProductos(): void {
    this.productService.obtenerProductos().subscribe({
      next: (res: any[]) => this.productos = res,
      error: (err: any) => console.error('Error cargando productos', err)
    });
  }

  onFileChange(event: any): void {
    const file = event.target.files[0];
    if (!file) return;

    this.archivoImagen = file;

    const reader = new FileReader();
    reader.onload = () => this.imagenPrevia = reader.result as string;
    reader.readAsDataURL(file);
  }

  guardar(): void {
    alert('GUARDAR EJECUTADO');

    if (this.formulario.invalid) return;

    const formData = new FormData();
    Object.entries(this.formulario.value).forEach(([key, value]) => {
      formData.append(key, String(value));
    });

    if (this.archivoImagen) {
      formData.append('imagen', this.archivoImagen);
    }

    if (this.editando && this.productoActual) {
      this.productService.actualizarProducto(this.productoActual.id, formData)
        .subscribe({
          next: () => {
            alert('Producto actualizado');
            this.reset();
            this.cargarProductos();
          },
          error: (err: any) => console.error('Error actualizando', err)
        });
    } else {
      this.productService.crearProducto(formData)
        .subscribe({
          next: () => {
            alert('Producto creado');
            this.reset();
            this.cargarProductos();
          },
          error: (err: any) => console.error('Error creando', err)
        });
    }
  }

  editar(p: any): void {
    this.editando = true;
    this.productoActual = p;
    this.formulario.patchValue(p);

    this.imagenPrevia = p.imagen
      ? `http://localhost/products/${p.imagen}`
      : null;
  }

  eliminar(id: number): void {
    if (!confirm('¿Eliminar producto?')) return;

    this.productService.eliminarProducto(id).subscribe({
      next: () => {
        alert('Producto eliminado');
        this.cargarProductos();
      },
      error: (err: any) => console.error('Error eliminando', err)
    });
  }

  reset(): void {
    this.formulario.reset({ disponibilidad: true });
    this.editando = false;
    this.productoActual = null;
    this.imagenPrevia = null;
    this.archivoImagen = null;
  }
}
