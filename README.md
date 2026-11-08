# E-Bank : Architecture Microservices et Chatbot

**Réalisé par :** Salma Majri  
**Filière :** SDIA-2, ENSET  
**Encadrant :** Prof. Mohammed El Youssfi

---

## Description

Ce projet est une application bancaire en **microservices** accompagnée d'un **chatbot** capable de répondre à des questions sur les clients et leurs comptes bancaires. Le chatbot est accessible depuis trois canaux : **Discord**, **Telegram** et un **portail web**.

---

## Architecture

| Service             | Port   | Rôle                                                              |
| :------------------ | :----- | :---------------------------------------------------------------- |
| `customer-service`  | 8056   | Gestion des clients (API REST, documentation Swagger / OpenAPI)   |
| `ebank-service`     | 8057   | Gestion des comptes bancaires (courant et épargne)                |
| `discovery-service` | 8761   | Annuaire des services (Eureka)                                    |
| `gateway-service`   | 9999   | Point d'entrée unique qui route les requêtes vers les services    |
| Chatbot             | -      | Interface en langage naturel (Discord, Telegram, portail web)     |

Les services s'enregistrent auprès d'Eureka. La passerelle les atteint par leur nom : `/CUSTOMER-SERVICE/...` et `/EBANK-SERVICE/...`.

---

## Points d'accès

| URL                                              | Description                      |
| :----------------------------------------------- | :------------------------------- |
| `http://localhost:8056/customers`                | Liste des clients                |
| `http://localhost:8056/swagger-ui/index.html`    | Documentation Swagger            |
| `http://localhost:8761`                          | Tableau de bord Eureka           |
| `http://localhost:9999/CUSTOMER-SERVICE/customers` | Clients via la passerelle      |
| `http://localhost:9999/EBANK-SERVICE/accounts`   | Comptes via la passerelle        |

---

## Captures d'écran

### 1. Service des clients

![Liste des clients sur le port 8056](screenshots/1.png)

Liste des clients renvoyée directement par `customer-service` : Salma, Ali et Aicha.

![Documentation Swagger du service des clients](screenshots/2.png)

Documentation Swagger (OpenAPI 3.0) du contrôleur `customer-rest-controller` : routes `GET /customers`, `POST /customers` et `GET /customers/{id}`.

### 2. Passerelle et découverte de services

![Liste des comptes via la passerelle](screenshots/3.png)

Liste des comptes (courant et épargne) obtenue via la passerelle sur le port 9999.

![Tableau de bord Eureka](screenshots/4.png)

Tableau de bord Eureka : `CUSTOMER-SERVICE`, `DISCOVERY-SERVICE`, `EBANK-SERVICE` et `GATEWAY-SERVICE` sont enregistrés avec le statut UP.

![Clients via la passerelle](screenshots/5.png)

Accès aux clients par la passerelle avec la route `/CUSTOMER-SERVICE/customers`.

![Comptes via la passerelle](screenshots/6.png)

Accès aux comptes par la passerelle avec la route `/EBANK-SERVICE/accounts`.

### 3. Chatbot Discord

![Chatbot Discord : liste des clients](screenshots/7.png)

Sur le serveur `Test_Bot`, la demande « donne moi la liste des clients » renvoie les trois clients avec leur identifiant et leur e-mail.

![Chatbot Discord : liste des comptes](screenshots/8.png)

La demande « la liste des comptes » renvoie les comptes bancaires avec leur identifiant, leur solde, leur date de création et le client associé.

### 4. Chatbot Telegram

![Chatbot Telegram EbankBot](screenshots/9.png)

Le bot `EbankBot` répond à « Liste des clients » puis à « Liste des comptes de client numero 2 » (comptes courant et épargne du client Ali).

### 5. Portail web

![Portail web E-Bank, écran d'accueil](screenshots/10.png)

Écran d'accueil du portail **E-Bank AI Chatbot**.

![Portail web : détails et liste des clients](screenshots/11.png)

Conversation sur le portail : message de bienvenue, détails du client numéro 1, puis liste de tous les clients.

![Portail web : comptes d'un client](screenshots/12.png)

Liste des comptes du client numéro 1 (identifiant et solde), puis détails du client numéro 3.
