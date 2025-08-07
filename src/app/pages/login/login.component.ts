import { Component } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Alerta } from '../../services/alerts.service';
import { ApiService, LoginRequest, RecoverRequest, RegisterRequest, TbPerson, TbProfile, TbUser } from '../../services/interceptor.service';
import { NgClass, NgFor, NgIf } from '@angular/common';
import * as bootstrap from 'bootstrap';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, FormsModule, NgIf, NgClass, NgFor],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  loginForm: FormGroup;
  submitted = false;

  registerForm: FormGroup;
  submitted2 = false;

  listProfiles: TbProfile[] = [];

  // Nueva variable
  showRegister = false;

  showPassword = false;
  showPasswordRegister = false;

  recoverEmail: string = '';
  private recoverModal!: bootstrap.Modal;

  loadingLogin = false;
  loadingRegister = false;
  loadingRecover = false;

  constructor(private fb: FormBuilder, private router: Router) {
    // Login ahora es userName
    this.loginForm = this.fb.group({
      userName: ['', Validators.required],
      password: ['', Validators.required]
    });

    this.registerForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],        // <-- opcional
      address: [''],      // <-- opcional
      password: ['', Validators.required],
      profileId: ['', Validators.required]
    });
  }

  // Getters para HTML
  get fLogin() { return this.loginForm.controls; }
  get fRegister() { return this.registerForm.controls; }

  // Nueva función
  async toggleRegister() {
    this.listProfiles = [];
    if(this.showRegister){
      this.showRegister = false;
    }else{
      const profileGet = await ApiService.profileGet();
      this.listProfiles = profileGet;

      this.showRegister = true;
    }
  }

  async onRegister() {
    this.submitted2 = true;
    if (this.registerForm.invalid) return;

    this.loadingRegister = true;
    const { firstName, lastName, email, telefone, address, password, profileId } = this.registerForm.value;

    try {
      // 1. Crear persona
      const personData: TbPerson = {
        namePerson: firstName,
        lastNamePerson: lastName,
        emailPerson: email,
        telefonePerson: telefone,
        addressPerson: address
      };

      const resPerson = await ApiService.personsAdd(personData) as TbPerson;
      if (!resPerson) throw new Error('Error al crear la persona');

      const idPerson = resPerson.idPerson; // <-- idPerson devuelto

      if (idPerson == null || idPerson <= 0) throw new Error('Error al crear la persona');

      // 2. Crear usuario
      const userData: RegisterRequest = {
        userName: email,
        password: password,
        idPerson: idPerson,
        idProfile: Number(profileId)
      };

      const resUser = await ApiService.loginAdd(userData);

      if (resUser) {
        Alerta.AlertaOKMessage(resUser);
        this.registerForm.reset();
        this.showRegister = false;
      }
    } catch (err: any) {
      Alerta.AlertaError(err?.error?.message || 'Error al registrar el usuario');
    } finally {
      this.loadingRegister = false;
    }
  }

  // Abrir modal de recuperación
  openRecoverModal(event: Event) {
    event.preventDefault();
    const modalElement = document.getElementById('recoverModal');
    if (modalElement) {
      this.recoverModal = new bootstrap.Modal(modalElement);
      this.recoverModal.show();
    }
  }

  // Enviar recuperación
  async sendRecover() {
    if (!this.recoverEmail) {
      Alerta.AlertaError('Debes ingresar un correo válido');
      return;
    }

    this.loadingRecover = true;
    try {
      const recover: RecoverRequest = { email: this.recoverEmail };
      const res = await ApiService.loginRecover(recover);

      if (res) {
        Alerta.AlertaOKMessage(res);
        this.recoverModal.hide();
        this.recoverEmail = '';
      }
    } catch (err: any) {
      Alerta.AlertaError(err?.error?.message || 'Error al enviar recuperación');
    } finally {
      this.loadingRecover = false;
    }
  }

  // Login normal (email / contraseña)
  async onSubmit() {
    this.submitted = true;

    if (this.loginForm.invalid) return;

    this.loadingLogin = true;
    const { userName, password } = this.loginForm.value;
    try {
      const LoginModel: LoginRequest = {
        userName: userName,
        password: password
      };

      const res = await ApiService.login(LoginModel);

      if (res) {
        Alerta.AlertaOK();
        await localStorage.setItem('token', res.token);
        this.router.navigate(['/dashboard']);
      }

    } catch (err: any) {
      Alerta.AlertaError(err?.error?.message || 'Usuario o contraseña incorrectos');
    } finally {
      this.loadingLogin = false;
    }
  }

  async forgotPassword(event: Event) {
    event.preventDefault();

    // correo electrónico para restablecer la contraseña
    const email = this.loginForm.get('email')?.value;
    if (!email) {
      Alerta.AlertaError('Por favor, ingresa tu correo electrónico para restablecer la contraseña.')
      return;
    }

    var recover: RecoverRequest = {
      email: email
    }

    const res = await ApiService.loginRecover(recover);

    if(res){
      Alerta.AlertaOKMessage(res);
    }
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  togglePasswordRegister() {
    this.showPasswordRegister = !this.showPasswordRegister;
  }
}
