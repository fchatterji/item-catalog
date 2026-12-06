import { Observable, firstValueFrom } from 'rxjs';

// Base URL of the Django REST backend (`uv run python manage.py runserver` in backend/).
export const API_URL = 'http://localhost:8000';

/** Await a single HTTP response, logging failures before rethrowing them. */
export async function request<T>(source: Observable<T>): Promise<T> {
  try {
    return await firstValueFrom(source);
  } catch (error) {
    console.error('An error occurred', error);
    throw error;
  }
}
