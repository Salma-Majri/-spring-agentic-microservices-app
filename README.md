# E-Bank : Architecture Microservices et Chatbot

![Spring Boot](https://img.shields.io/badge/Spring_Boot-Microservices-6DB33F?style=flat-square)
![Spring Cloud](https://img.shields.io/badge/Spring_Cloud-Microservices-6DB33F?style=flat-square)
![Angular](https://img.shields.io/badge/Angular-Web_Portal-DD0031?style=flat-square)
![Gemini](https://img.shields.io/badge/Gemini-AI_Chatbot-4285F4?style=flat-square)
![MCP](https://img.shields.io/badge/MCP-Tools-111827?style=flat-square)
![Kafka](https://img.shields.io/badge/Apache_Kafka-Events-231F20?style=flat-square)
![Keycloak](https://img.shields.io/badge/Keycloak-OAuth_2.0-4D4D4D?style=flat-square)
![Eureka](https://img.shields.io/badge/Eureka-Discovery_Service-F89820?style=flat-square)
![Gateway](https://img.shields.io/badge/Spring_Cloud-Gateway-0A9396?style=flat-square)
![OpenAPI](https://img.shields.io/badge/OpenAPI-3.0-85EA2D?style=flat-square)
![Discord](https://img.shields.io/badge/Discord-Bot-5865F2?style=flat-square)
![Telegram](https://img.shields.io/badge/Telegram-Bot-26A5E4?style=flat-square)

**Réalisé par :** Salma Majri  
**Filière :** SDIA-2, ENSET  
**Encadrant :** Prof. Mohammed Youssfi

---

## Description

Ce projet est une application bancaire en **microservices** accompagnée d'un **chatbot** capable de répondre à des questions sur les clients et leurs comptes bancaires. Le chatbot est accessible depuis trois canaux : **Discord**, **Telegram** et un **portail web**.

Le projet comporte deux étapes :

1. **Version initiale** : microservices clients et comptes, découverte de services, passerelle et chatbot multi-canal.
2. **Amélioration** : parcours de demande de crédit, sécurisé par Keycloak, avec événements Kafka, notifications et tableau de bord conseiller.

---

# Partie 1 : Version initiale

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

---

# Partie 2 : Amélioration, parcours crédit

Cette partie ajoute un parcours de demande de crédit disponible par deux canaux (portail Angular et Telegram via MCP) :

- le client dépose une demande de crédit et reçoit une référence unique (`CRD-2026-...`) ;
- le conseiller consulte un tableau de bord et accepte ou refuse la demande avec un motif ;
- chaque événement est publié dans **Apache Kafka** et transformé en notification consultable par le client ;
- l'authentification et les rôles sont gérés par **Keycloak** (OAuth 2.0 / OpenID Connect).

## Nouveaux composants

| Composant              | Port | Rôle                                                                           |
| :--------------------- | :--- | :----------------------------------------------------------------------------- |
| `credit-service`       | 8083 | Demandes de crédit, décisions du conseiller, tableau de bord, producteur Kafka |
| `notification-service` | 8084 | Consommateur Kafka, historique des notifications des clients                   |
| `ebank-chatbot`        | 8058 | Chatbot en langage naturel (Gemini, clients MCP vers les ports 8056 et 8057)   |
| Keycloak               | 8180 | Serveur d'authentification (realm `ebank-realm`, client `ebank-frontend`)      |
| Apache Kafka           | 9092 | Bus d'événements (lancé avec Docker)                                           |
| MySQL                  | 3306 | Base `ebank_credit_db` utilisée par `credit-service` et `notification-service` |

Les services `customer-service` (8056) et `ebank-service` (8057) exposent aussi un serveur MCP sur `/mcp`, consommé par `ebank-chatbot`. Les services `ebank-service`, `credit-service` et `notification-service` sont protégés par des jetons JWT émis par Keycloak (`issuer-uri` : `http://localhost:8180/realms/ebank-realm`). La base de `ebank-service` est une base H2 en mémoire.

## Schéma d'architecture

Le schéma montre les deux parcours de dépôt d'une demande de crédit (Angular et Telegram via MCP), le rôle de Keycloak et les échanges Kafka.

```mermaid
flowchart LR
    Client([Client])
    Conseiller([Conseiller])
    Telegram[EbankBot Telegram]
    Angular[Portail Angular]
    KC[Keycloak 8180]
    GW[Gateway 9999]
    BOT[ebank-chatbot 8058<br/>Gemini + clients MCP]
    CS[credit-service 8083]
    NS[notification-service 8084]
    K{{Apache Kafka}}
    DB1[(Base crédits)]
    DB2[(Base notifications)]
    CUST[customer-service 8056]
    EB[ebank-service 8057]

    Client -->|"Parcours 1"| Angular
    Conseiller -->|"décision"| Angular
    Angular -->|"connexion"| KC
    KC -->|"jeton JWT"| Angular
    Angular -->|"REST + Bearer JWT"| GW
    GW -.->|"vérifie le jeton"| KC
    GW --> CS
    GW --> NS

    Client -->|"Parcours 2"| Telegram
    Telegram --> BOT
    BOT -->|"MCP /mcp"| CUST
    BOT -->|"MCP /mcp"| EB
    BOT -.->|"création et suivi de crédit"| CS

    CS --> DB1
    CS -->|"événement : création, décision"| K
    K -->|"@KafkaListener"| NS
    NS --> DB2
```

## Prérequis et lancement

### Prérequis

- Java et Maven pour les microservices Spring Boot
- Node.js et Angular CLI pour le portail web
- Docker et Docker Compose (Kafka, et Keycloak selon la configuration du projet)
- MySQL sur le port 3306 (la base `ebank_credit_db` est créée automatiquement au démarrage)
- Un bot Telegram (`EbankBot`), un bot Discord et une clé Gemini pour le chatbot, fournis par variables d'environnement : `GEMINI_API_KEY`, `DISCORD_TOKEN` et `TELEGRAM_TOKEN`

### Étapes de lancement

1. **Lancer l'infrastructure** (Kafka) avec Docker :
   ```bash
   docker compose up -d
   ```
2. **Lancer Keycloak** sur le port 8180 et vérifier que le realm `ebank-realm` et le client `ebank-frontend` existent, avec les comptes de démonstration ci-dessous.
3. **Lancer `discovery-service`** (Eureka, port 8761).
4. **Lancer les services métier** : `customer-service`, `ebank-service`, `credit-service`, `notification-service`.
5. **Lancer `gateway-service`** (port 9999) puis `ebank-chatbot` (port 8058).
6. **Lancer le portail Angular** :
   ```bash
   npm install
   ng serve
   ```
7. Vérifier dans le tableau de bord Eureka (`http://localhost:8761`) que les services sont en statut UP.

## Configuration de Kafka

L'architecture événementielle repose sur Apache Kafka (lancé via l'infrastructure Docker du projet) afin de découpler le traitement des demandes de crédit, la publication des événements métier et la notification des clients.

### Rôle des composants

- **Broker / infrastructure** : déclaré dans `docker-compose` et référencé dans les propriétés Spring Boot (`spring.kafka.bootstrap-servers`) de `credit-service` et `notification-service`.
- **Producteur (`credit-service`)** : publie un événement après l'enregistrement en base lors de la création d'une demande (canal Angular ou Telegram) et après la décision du conseiller (`ACCEPTEE` / `REFUSEE` avec motif), en utilisant la **référence de la demande** (`CRD-2026-...`) comme clé Kafka.
- **Consommateur (`notification-service`)** : écoute les événements de décision via `@KafkaListener`, rattache la notification au client concerné et expose l'historique consultable dans Angular.

Paramètres principaux (broker sur `localhost:9092`) :

| Paramètre                                  | Valeur                  |
| :----------------------------------------- | :---------------------- |
| `spring.kafka.bootstrap-servers`           | `localhost:9092`        |
| `spring.kafka.consumer.group-id`           | `notification-group`    |
| `spring.kafka.consumer.auto-offset-reset`  | `earliest`              |
| Sérialisation clé et valeur (producteur)   | `StringSerializer`      |
| Désérialisation clé et valeur (consommateur) | `StringDeserializer`  |
| Réessais du listener                       | 3 tentatives maximum, intervalle initial de 1 seconde |

### Idempotence et résilience

- Chaque événement porte un identifiant unique pour éviter les doublons en cas de rejeu ou de redémarrage du consommateur.
- Le traitement côté `notification-service` vérifie cet identifiant avant d'insérer la notification en base (un seul enregistrement même si le même message est rejoué).
- Les offsets sont gérés pour supporter l'arrêt puis le redémarrage du consommateur sans perte des décisions prises pendant l'indisponibilité.

### Vérification pendant la démonstration

1. Arrêter le consommateur de `notification-service`.
2. Traiter une demande côté conseiller (depuis Angular).
3. Redémarrer `notification-service` et vérifier l'apparition de la notification côté client.
4. Rejouer le même événement Kafka et vérifier qu'aucun doublon n'apparaît.

## Comptes de démonstration

| Rôle       | Nom d'utilisateur | Mot de passe |
| :--------- | :---------------- | :----------- |
| Client     | `client1`         | `ali`        |
| Conseiller | `conseiller1`     | `salma`      |

Ces comptes sont définis dans le realm Keycloak `ebank-realm` et utilisés avec le client `ebank-frontend`.

## Points d'accès supplémentaires

| URL                                                                      | Description                          |
| :----------------------------------------------------------------------- | :----------------------------------- |
| `http://localhost:8180/realms/ebank-realm/protocol/openid-connect/token` | Obtention d'un jeton (Keycloak)      |
| `http://localhost:9999/api/credits`                                      | Demandes de crédit via la passerelle |
| `http://localhost:9999/api/credits/{id}/decision`                        | Décision du conseiller (PUT)         |
| `http://localhost:9999/api/credits/dashboard`                            | Tableau de bord du conseiller        |
| `http://localhost:9999/api/notifications/my`                             | Notifications du client connecté     |

## Scénarios à tester

1. **Authentification** : se connecter avec `client1` puis avec `conseiller1` (page Keycloak ou requête `POST` sur le endpoint de jeton avec `grant_type=password`).
2. **Dépôt d'une demande depuis Angular** : saisir un montant et une durée dans la page Crédits, confirmer, et vérifier la référence `CRD-2026-...` avec le statut `EN_ATTENTE`.
3. **Liaison Telegram** : renseigner le Chat ID Telegram et le Customer ID, puis cliquer sur « Lier mon compte Telegram ». Tant que le compte n'est pas lié, `EbankBot` refuse de consulter les demandes de crédit et demande de lier le compte.
4. **Dépôt d'une demande depuis Telegram (MCP)** : demander un crédit à `EbankBot` (par exemple 13 000 MAD sur 10 mois) et vérifier la référence renvoyée.
5. **Suivi multi-canal** : demander l'état des demandes sur Telegram et vérifier que les demandes déposées par Angular et par Telegram apparaissent ensemble.
6. **Décision du conseiller** : depuis le tableau de bord, accepter une demande ou la refuser avec un motif.
7. **Notifications** : vérifier la cloche du client (notifications non lues, bouton « Marquer comme lue ») et l'appel `GET /api/notifications/my`.
8. **Sécurité** : appeler un endpoint sans jeton valide et vérifier la réponse `401 Unauthorized`.
9. **Idempotence Kafka** : rejouer une décision et vérifier le message « Duplicate event ignored (idempotency) » dans les logs de `notification-service`.
10. **Résilience** : suivre la procédure « Vérification pendant la démonstration » de la section Kafka.

## Captures d'écran

### 6. Parcours crédit : authentification et API

Obtention d'un jeton d'accès pour `client1` auprès de Keycloak (`grant_type=password`, client `ebank-frontend`, realm `ebank-realm`) : réponse 200 OK avec `access_token` et `refresh_token`.

![Jeton Keycloak pour client1](screenshots/16.png)

Création d'une demande de crédit (`POST /api/credits`, jeton Bearer) : réponse 201 Created avec la référence `CRD-2026-5A1B14CE`, un montant de 25 000 sur 24 mois, le canal `ANGULAR` et le statut `EN_ATTENTE`.

![Création d'une demande de crédit](screenshots/17.png)

Consultation des demandes du client connecté (`GET /api/credits/my`) : la liste contient les demandes `CRD-2026-5A1B14CE` et `CRD-2026-AABD327B`, toutes deux en attente.

![Liste des demandes du client](screenshots/18.png)

Obtention d'un jeton d'accès pour `conseiller1` auprès de Keycloak.

![Jeton Keycloak pour conseiller1](screenshots/19.png)

Appel de `PUT /api/credits/2/decision` via la passerelle : réponse 401 Unauthorized lorsque l'appel n'est pas autorisé par un jeton valide.

![Décision refusée sans jeton valide](screenshots/20.png)

Décision du conseiller sur la demande 1 (`decision` = `ACCEPTEE`, motif « Dossier complet ») : réponse 200 OK, statut `ACCEPTEE` et date de décision renseignée.

![Décision du conseiller : demande acceptée](screenshots/21.png)

Tableau de bord (`GET /api/credits/dashboard`) : `totalCount` 2, `pendingCount` 1, `acceptedCount` 1, `refusedCount` 0 et un délai moyen de traitement (`averageProcessingHours`).

![Statistiques du tableau de bord](screenshots/22.png)

Décision sur la demande 2 via la passerelle (port 9999) avec un jeton valide : réponse 200 OK, statut `ACCEPTEE`, motif « Dossier complet et valide ».

![Décision via la passerelle](screenshots/23.png)

Consultation des notifications du client (`GET /api/notifications/my`) : la notification de la demande `CRD-2026-AABD327B` (25 000,00 MAD) indique qu'elle a été acceptée, avec `readFlag` à `false`.

![Notifications du client](screenshots/24.png)

### 7. Kafka : idempotence et réception des événements

Test d'idempotence : une nouvelle décision est envoyée sur la demande 2 avec le motif « Test idempotency », la réponse est 200 OK.

![Test d'idempotence : requête](screenshots/25.png)

Dans les logs de `notification-service`, le message « Duplicate event ignored (idempotency) » confirme que l'événement déjà traité (`eventId` `CRD-2026-5A1B14CE_ACCEPTEE_2`) n'a pas créé de notification en double.

![Test d'idempotence : logs du consommateur](screenshots/26.png)

Logs du consommateur Kafka (`CreditEventConsumer`) : réception des événements `CREDIT_REQUEST_CREATED` avec la référence, le statut `EN_ATTENTE` et l'identifiant unique de l'événement.

![Réception des événements Kafka](screenshots/28.png)

### 8. Portail web : espace client

Page de connexion Keycloak (`ebank-realm`) avec le compte `client1`.

![Connexion Keycloak : client1](screenshots/29.png)

Page **Crédits & Liaison Telegram** du client : liaison du compte Telegram (Chat ID et Customer ID, message « Compte Telegram lié avec succès ! »), formulaire de nouvelle demande de crédit (15 000 MAD sur 12 mois) avec récapitulatif, et cloche indiquant 3 notifications non lues.

![Portail client : liaison Telegram et nouvelle demande](screenshots/30.png)

Tableau « Mes Demandes de Crédit » : référence, montant, durée, statut (En attente, Refusée, Acceptée) et motif de chaque demande.

![Portail client : mes demandes de crédit](screenshots/31.png)

Panneau des notifications : 3 notifications non lues, par exemple le refus de la demande `CRD-2026-8A049903` pour dossier incomplet, avec le bouton « Marquer comme lue ».

![Portail client : notifications](screenshots/32.png)

### 9. Portail web : espace conseiller

Page de connexion Keycloak avec le compte `conseiller1`.

![Connexion Keycloak : conseiller1](screenshots/33.png)

**Tableau de bord Conseiller** : compteurs (1 en attente, 2 acceptées, 1 refusée, délai moyen 5.5 h), filtre par date et tableau des demandes avec les boutons Accepter et Refuser (motif demandé en cas de refus).

![Tableau de bord du conseiller](screenshots/34.png)

### 10. Chatbot Telegram : parcours crédit

Avant la liaison du compte : à la demande « Affiche mes demandes de crédit », `EbankBot` répond que le compte Telegram n'est pas encore lié à un compte E-Bank et invite l'utilisateur à le lier d'abord (via la page Crédits du portail) avant de consulter ses demandes.

![Chatbot Telegram : compte non lié](screenshots/36.png)

Après la liaison du compte : cette capture d'écran montre un échange avec EbankBot sur Telegram illustrant deux fonctionnalités clés du parcours crédit :

- **Création de crédit via MCP** : l'utilisateur demande `13 000 MAD` sur `10 mois` et le bot confirme l'enregistrement avec la référence `CRD-2026-78115BD3` (`EN_ATTENTE`).
- **Consultation multi-canal du statut** : à la question sur l'état des demandes, le bot renvoie l'historique rattaché au compte, incluant la demande Telegram (`13 000 MAD`) et des demandes déposées via `Angular` (`589 000 MAD`), toutes en `EN_ATTENTE`.

![Chatbot Telegram : création et suivi de crédit via MCP](screenshots/35.png)