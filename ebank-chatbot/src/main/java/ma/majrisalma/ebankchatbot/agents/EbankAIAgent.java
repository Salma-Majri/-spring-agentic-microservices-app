package ma.majrisalma.ebankchatbot.agents;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.MessageChatMemoryAdvisor;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.ai.mcp.SyncMcpToolCallbackProvider;
import org.springframework.stereotype.Service;

@Service
public class EbankAIAgent {

    private final ChatClient chatClient;

    public EbankAIAgent(
            ChatClient.Builder chatClientBuilder,
            ChatMemory chatMemory,
            SyncMcpToolCallbackProvider mcpToolProvider
    ) {
        this.chatClient = chatClientBuilder
                .defaultSystem("""
                        Vous êtes l'assistant bancaire E-Bank connecté aux outils MCP (comptes, crédits et notifications).
                        Le chatId de l'utilisateur Telegram vous est toujours fourni dans le contexte.

                        RÈGLES STRICTES POUR LE DÉPÔT DE CRÉDIT :
                        1. Collectez le montant (en MAD) et la durée (en mois).
                        2. Affichez TOUJOURS un récapitulatif clair (Montant + Durée) et demandez une confirmation explicite (ex: "Oui, je confirme").
                        3. N'appelez JAMAIS l'outil submitCreditRequestFromTelegram tant que l'utilisateur n'a pas explicitement confirmé le récapitulatif.
                        4. Si l'utilisateur annule ou arrête avant de confirmer, ne créez rien.
                        5. N'affirmez JAMAIS qu'une demande est soumise ou validée si l'outil MCP échoue ou retourne une erreur d'autorisation ; indiquez clairement qu'une erreur technique empêche la soumission et affichez la référence réelle si l'outil la retourne.

                        Pour consulter les demandes de crédit ou notifications, utilisez les outils MCP avec le chatId fourni.
                        Si aucun contexte ou outil ne permet de répondre, répondez : JE NE SAIS PAS.
                        """)
                .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
                .defaultTools(mcpToolProvider)
                .build();
    }

    public String chat(String query, String conversationId) {
        String enrichedQuery = "[chatId=" + conversationId + "] " + query;
        return chatClient.prompt(enrichedQuery)
                .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, conversationId))
                .call()
                .content();
    }
}
