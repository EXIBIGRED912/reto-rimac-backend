Reto Rimac Backend

Este proyecto implementa un backend serverless en AWS que simula el flujo de agendamiento de citas médicas de forma asincrónica. Utiliza AWS Lambda, API Gateway, DynamoDB, SNS, SQS y EventBridge, desarrollado con Node.js 20 y TypeScript mediante el framework Serverless.

El flujo del sistema inicia cuando se crea un agendamiento con estado “pending” y, mediante eventos asincrónicos, pasa automáticamente al estado “completed”.

Endpoints principales:
POST /appointments -> Inicia el proceso de agendamiento.
GET /insured/{insuredId} -> Consulta el estado del agendamiento.

Despliegue:

Instalar dependencias: npm install

Configurar credenciales AWS: aws configure (región us-east-1)

Desplegar con: npx sls deploy

Flujo general:
API Gateway -> Lambda appointment -> SNS -> SQS (por país) -> Lambda PE/CL -> EventBridge -> Lambda updater -> DynamoDB

Autor: Abner del Carpio
Stack: AWS, Serverless Framework, Node.js, TypeScript