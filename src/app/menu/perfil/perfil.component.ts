import { Component } from '@angular/core';
import { NgIf, NgFor } from '@angular/common';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [NgIf, NgFor],
  templateUrl: './perfil.component.html',
  styleUrls: ['./perfil.component.css']
})
export class PerfilComponent {

  compras = [
    {
      nombre: 'Producto 1',
      precio: 12000,
      descripcion: 'Body text.'
    },
    {
      nombre: 'Producto 2',
      precio: 8500,
      descripcion: 'Body text.'
    }
  ];

}
