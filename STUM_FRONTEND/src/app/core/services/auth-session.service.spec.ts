import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthSessionService } from './auth-session.service';

describe('AuthSessionService', () => {
  let service: AuthSessionService;
  let httpController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AuthSessionService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(AuthSessionService);
    httpController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('sends the current and new password to the authenticated endpoint', () => {
    const response = { message: 'Senha alterada com sucesso.' };

    service
      .alterarSenha('SenhaAtual123', 'NovaSenhaSegura123')
      .subscribe((result) => {
        expect(result).toEqual(response);
      });

    const request = httpController.expectOne(
      'http://localhost:3000/auth/change-password',
    );
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      senhaAtual: 'SenhaAtual123',
      novaSenha: 'NovaSenhaSegura123',
    });
    request.flush(response);
  });

  it('registers new accounts through the local development API', () => {
    service
      .cadastrar('Teste', 'teste@example.com', 'SenhaSegura123')
      .subscribe();

    const registration = httpController.expectOne(
      'http://localhost:3000/auth/register',
    );
    expect(registration.request.method).toBe('POST');
    expect(registration.request.body).toEqual({
      nome: 'Teste',
      email: 'teste@example.com',
      senha: 'SenhaSegura123',
    });
    registration.flush({});

    const login = httpController.expectOne('http://localhost:3000/auth/login');
    expect(login.request.method).toBe('POST');
    login.flush({
      user: {
        id: 'user-id',
        nome: 'Teste',
        email: 'teste@example.com',
        tipo: 'usuario',
      },
      accessToken: 'token',
      expiresAt: Date.now() + 60_000,
    });
  });
});
