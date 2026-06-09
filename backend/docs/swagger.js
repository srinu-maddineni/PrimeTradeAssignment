import swaggerJSDoc from "swagger-jsdoc";

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Primetrade API - Auth, RBAC & Tasks",
            version: "1.0.0",
            description: "A secure Node.js Express REST API with password hashing, JWT cookies, role-based controls, and task management.",
            contact: {
                name: "Developer Intern Candidate",
            },
        },
        servers: [
            {
                url: "http://localhost:5000",
                description: "Development server",
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                    description: "Enter your JWT token here (if not using cookies).",
                },
            },
        },
    },
    apis: ["./routes/*.js", "./controllers/*.js"], // files containing Swagger annotations
};

const swaggerSpec = swaggerJSDoc(options);
export default swaggerSpec;
