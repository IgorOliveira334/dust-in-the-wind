import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonHeader,
  IonToolbar,
  IonButtons,
  IonMenuButton,
  IonAvatar,
  IonButton,
  IonTitle,
  IonInput,
  IonItem,
  IonLabel
} from '@ionic/angular';
import { ToastController } from '@ionic/angular';
import { Router } from '@angular/router';

import { ApiCommandoService } from '../api-commando.service';
import { environment } from '../../environments/environment';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.page.html',
  styleUrls: ['./perfil.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonAvatar,
    IonButton,
    IonTitle,
    IonInput,
    IonItem,
    IonLabel
  ]
})
export class PerfilPage implements OnInit {
  private storage = inject(ApiCommandoService);
  private toastController = inject(ToastController);
  private router = inject(Router);

  nome = '';
  email = '';
  senhaAtual = '';
  senha = '';

  usuario: UserProfile | null = null;
  carregando = true;
  salvando = false;

  async ngOnInit(): Promise<void> {
    await this.carregarPerfil();
  }

  async carregarPerfil(): Promise<void> {
    this.carregando = true;

    try {
      const token = await this.storage.get('token');

      if (!token) {
        await this.router.navigate(['/login']);
        return;
      }

      const response = await fetch(
        `${environment.apiBaseUrl}/auth/me`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (response.status === 401) {
          await this.storage.remove('token');
          await this.storage.remove('user');
          await this.router.navigate(['/login']);
          return;
        }

        throw new Error(data.message || 'Não foi possível carregar o perfil.');
      }

      this.usuario = data.user;
      this.nome = data.user.name;
      this.email = data.user.email;

      await this.storage.set('user', JSON.stringify(data.user));

    } catch (error) {
      const mensagem = error instanceof Error
        ? error.message
        : 'Não foi possível conectar ao servidor.';

      await this.mostrarToast(mensagem, 'danger');

    } finally {
      this.carregando = false;
    }
  }

  async alterarPerfil(): Promise<void> {
    if (this.salvando) return;

    const nomeNovo = this.nome.trim();

    if (!nomeNovo || nomeNovo.length < 2) {
      await this.mostrarToast('Informe um nome válido.', 'warning');
      return;
    }

    const nomeMudou = nomeNovo !== this.usuario?.name;
    const desejaTrocarSenha = this.senha.length > 0;

    if (!nomeMudou && !desejaTrocarSenha) {
      await this.mostrarToast('Nenhuma alteração foi feita.', 'warning');
      return;
    }

    if (desejaTrocarSenha) {
      if (!this.senhaAtual) {
        await this.mostrarToast('Informe sua senha atual.', 'warning');
        return;
      }

      if (this.senha.length < 12) {
        await this.mostrarToast(
          'A nova senha precisa ter pelo menos 12 caracteres.',
          'warning'
        );
        return;
      }

      if (new TextEncoder().encode(this.senha).length > 72) {
        await this.mostrarToast(
          'A nova senha deve ter no máximo 72 bytes em UTF-8.',
          'warning'
        );
        return;
      }
    }

    this.salvando = true;

    try {
      const token = await this.storage.get('token');

      if (!token) {
        await this.router.navigate(['/login']);
        return;
      }

      const body: {
        name?: string;
        currentPassword?: string;
        newPassword?: string;
      } = {};

      if (nomeMudou) {
        body.name = nomeNovo;
      }

      if (desejaTrocarSenha) {
        body.currentPassword = this.senhaAtual;
        body.newPassword = this.senha;
      }

      const response = await fetch(
        `${environment.apiBaseUrl}/auth/me`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(body)
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || 'Não foi possível atualizar o perfil.');
      }

      this.usuario = data.user;
      this.nome = data.user.name;
      this.email = data.user.email;

      await this.storage.set('user', JSON.stringify(data.user));

      // Ao trocar a senha, o servidor invalida os tokens antigos e devolve um novo.
      if (typeof data.token === 'string') {
        await this.storage.set('token', data.token);
      }

      this.senhaAtual = '';
      this.senha = '';

      await this.mostrarToast(
        'Perfil atualizado com sucesso!',
        'success'
      );

    } catch (error) {
      const mensagem = error instanceof Error
        ? error.message
        : 'Não foi possível conectar ao servidor.';

      await this.mostrarToast(mensagem, 'danger');

    } finally {
      this.salvando = false;
    }
  }

  async sair(): Promise<void> {
    await this.storage.remove('token');
    await this.storage.remove('user');
    await this.router.navigate(['/login']);
  }

  private async mostrarToast(
    mensagem: string,
    cor: 'success' | 'warning' | 'danger'
  ): Promise<void> {
    const toast = await this.toastController.create({
      message: mensagem,
      duration: 2800,
      position: 'bottom',
      color: cor
    });

    await toast.present();
  }
}