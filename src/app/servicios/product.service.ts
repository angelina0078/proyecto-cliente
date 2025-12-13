import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private apiUrl = 'http://localhost/api_proyecto/public/products';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    let headers = new HttpHeaders();

    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        headers = headers.set('Authorization', `Bearer ${token}`);
      }
    }

    return headers;
  }

  obtenerProductos(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl)
      .pipe(catchError(this.handleError));
  }

  crearProducto(data: FormData): Observable<any> {
    return this.http.post(this.apiUrl, data, {
      headers: this.getHeaders()
    }).pipe(catchError(this.handleError));
  }

  actualizarProducto(id: number, data: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}/${id}`, data, {
      headers: this.getHeaders()
    }).pipe(catchError(this.handleError));
  }

  eliminarProducto(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders()
    }).pipe(catchError(this.handleError));
  }

  private handleError(error: any) {
    console.error('ProductService error:', error);
    return throwError(() => error);
  }
}
