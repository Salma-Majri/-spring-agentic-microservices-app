import { Injectable } from '@angular/core';
import Keycloak from 'keycloak-js';

@Injectable({
  providedIn: 'root'
})
export class KeycloakService {
  private keycloak: Keycloak;

  constructor() {
    this.keycloak = new Keycloak({
      url: 'http://localhost:8180',
      realm: 'ebank-realm',
      clientId: 'ebank-frontend'
    });
  }

  async init(): Promise<boolean> {
    try {
      const authenticated = await this.keycloak.init({
        onLoad: 'login-required',
        checkLoginIframe: false,
        silentCheckSsoRedirectUri: undefined,
      });
      return authenticated;
    } catch (error) {
      console.error('Keycloak init failed:', error);
      return false;
    }
  }

  getToken(): string | undefined {
    return this.keycloak.token;
  }

  getUsername(): string {
    return this.keycloak.tokenParsed?.['preferred_username'] || '';
  }

  getRoles(): string[] {
    const realmAccess = this.keycloak.tokenParsed?.['realm_access'];
    return realmAccess?.['roles'] || [];
  }

  isAdvisor(): boolean {
    const roles = this.getRoles();
    return roles.some(r => ['CONSEILLER', 'ADMIN'].includes(r.toUpperCase()));
  }

  logout(): void {
    this.keycloak.logout({ redirectUri: window.location.origin });
  }

  getKeycloakInstance(): Keycloak {
    return this.keycloak;
  }
}
