# E-Bank : Architecture Microservices et Chatbot

![Spring Boot](https://img.shields.io/badge/Spring_Boot-Microservices-6DB33F?style=flat-square)
![Spring Cloud](https://img.shields.io/badge/Spring_Cloud-Microservices-6DB33F?style=flat-square)
![Angular](https://img.shields.io/badge/Angular-Web_Portal-DD0031?style=flat-square)
![Gemini](https://img.shields.io/badge/Gemini-AI_Chatbot-4285F4?style=flat-square)
![Eureka](https://img.shields.io/badge/Eureka-Discovery_Service-F89820?style=flat-square)
![Gateway](https://img.shields.io/badge/Spring_Cloud-Gateway-0A9396?style=flat-square)
![OpenAPI](https://img.shields.io/badge/OpenAPI-3.0-85EA2D?style=flat-square)
![Discord](https://img.shields.io/badge/Discord-Bot-5865F2?style=flat-square)
![Telegram](https://img.shields.io/badge/Telegram-Bot-26A5E4?style=flat-square)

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

| URL                                                | Description                |
| :------------------------------------------------- | :------------------------- |
| `http://localhost:8056/customers`                  | Liste des clients          |
| `http://localhost:8056/swagger-ui/index.html`      | Documentation Swagger      |
| `http://localhost:8761`                            | Tableau de bord Eureka     |
| `http://localhost:9999/CUSTOMER-SERVICE/customers` | Clients via la passerelle  |
| `http://localhost:9999/EBANK-SERVICE/accounts`     | Comptes via la passerelle  |

---

## Captures d'écran

### 1. Service des clients

Liste des clients renvoyée directement par `customer-service` : Salma, Ali et Aicha.

![Liste des clients sur le port 8056](screenshots/1.png)

Documentation Swagger (OpenAPI 3.0) du contrôleur `customer-rest-controller` : routes `GET /customers`, `POST /customers` et `GET /customers/{id}`.

![Documentation Swagger du service des clients](screenshots/2.png)

### 2. Passerelle et découverte de services

Liste des comptes (courant et épargne) obtenue via la passerelle sur le port 9999.

![Liste des comptes via la passerelle](screenshots/3.png)

Tableau de bord Eureka : `CUSTOMER-SERVICE`, `DISCOVERY-SERVICE`, `EBANK-SERVICE` et `GATEWAY-SERVICE` sont enregistrés avec le statut UP.

![Tableau de bord Eureka](screenshots/4.png)

Accès aux clients par la passerelle avec la route `/CUSTOMER-SERVICE/customers`.

![Clients via la passerelle](screenshots/5.png)

Accès aux comptes par la passerelle avec la route `/EBANK-SERVICE/accounts`.

![Comptes via la passerelle](screenshots/6.png)

### 3. Chatbot Discord

Sur le serveur `Test_Bot`, la demande « donne moi la liste des clients » renvoie les trois clients avec leur identifiant et leur e-mail.

![Chatbot Discord : liste des clients](screenshots/7.png)

La demande « la liste des comptes » renvoie les comptes bancaires avec leur identifiant, leur solde, leur date de création et le client associé.

![Chatbot Discord : liste des comptes](screenshots/8.png)

### 4. Chatbot Telegram

Le bot `EbankBot` répond à « Liste des clients » puis à « Liste des comptes de client numero 2 » (comptes courant et épargne du client Ali).

![Chatbot Telegram EbankBot](screenshots/9.png)

### 5. Portail web

Le portail web **E-Bank Portal** comporte trois pages accessibles depuis la barre de navigation : Chatbot, Customers et Accounts.

Page **Chatbot** : l'assistant E-Bank AI répond à « List of customers » en affichant les trois clients, puis à « Accounts of customer number 1 » en affichant les comptes du client 1 (identifiant et solde).

![Portail web : page Chatbot](screenshots/13.png)

Page **Customers** (Customer Management) : tableau des clients enregistrés (ID, nom, e-mail) avec les actions Edit et Delete, et le bouton « Add New Customer ».

![Portail web : page Customers](screenshots/14.png)

Page **Accounts** (Bank Account Management) : tableau des comptes bancaires (identifiant, solde, type CURRENT_ACCOUNT ou SAVING_ACCOUNT, nom du client) avec les actions Edit et Delete, et le bouton « Add New Account ».

![Portail web : page Accounts](screenshots/15.png)