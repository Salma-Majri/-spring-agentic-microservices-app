package ma.majrisalma.ebankservice.services;

import ma.majrisalma.customerservice.entities.Customer;
import ma.majrisalma.ebankservice.entities.BankAccount;
import ma.majrisalma.ebankservice.feign.CustomerRestClient;
import ma.majrisalma.ebankservice.repository.TelegramLinkRepository;
import ma.majrisalma.ebankservice.repository.BankAccountRepository;
import org.springframework.ai.mcp.annotation.McpTool;
import org.springframework.ai.mcp.annotation.McpToolParam;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Service
public class EbankService {
    private final BankAccountRepository accountRepository;
    private final CustomerRestClient customerRestClient;
    private final TelegramLinkRepository telegramLinkRepository;

    public EbankService(
            BankAccountRepository accountRepository,
            CustomerRestClient customerRestClient,
            TelegramLinkRepository telegramLinkRepository) {
        this.accountRepository = accountRepository;
        this.customerRestClient = customerRestClient;
        this.telegramLinkRepository = telegramLinkRepository;
    }

    @McpTool(description = "Get all bank accounts")
    public List<BankAccount> getAllBankAccounts() {
        return accountRepository.findAll();
    }

    @McpTool(description = "Get a bank account by its ID including customer details")
    public BankAccount getBankAccountById(@McpToolParam(description = "The bank account id") String id) {
        BankAccount bankAccount = accountRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        Customer customer = customerRestClient.getCustomerById(bankAccount.getCustomerId());
        bankAccount.setCustomer(customer);
        return bankAccount;
    }

    @McpTool(description = "Save a new bank account")
    public BankAccount save(@McpToolParam(description = "The bank account to save") BankAccount bankAccount) {
        return accountRepository.save(bankAccount);
    }

    @McpTool(description = "Submit a credit request from Telegram after explicit user confirmation. NEVER call this tool unless the user has explicitly confirmed the summary (amount and duration).")
    public String submitCreditRequestFromTelegram(
            @McpToolParam(description = "Telegram chatId of the user") String chatId,
            @McpToolParam(description = "Credit amount in MAD") double amount,
            @McpToolParam(description = "Duration in months") int durationMonths) {

        var linkOpt = telegramLinkRepository.findByChatId(chatId);
        if (linkOpt.isEmpty()) {
            return "Votre compte Telegram n'est pas encore lié à votre compte E-Bank. Veuillez le lier depuis Angular.";
        }
        var link = linkOpt.get();

        RestClient restClient = RestClient.create("http://localhost:9999");
        return restClient.post()
                .uri("/api/credits")
                .header("Authorization", "Bearer " + link.getJwtToken())
                .body(Map.of(
                        "amount", amount,
                        "durationMonths", durationMonths,
                        "channel", "TELEGRAM"
                ))
                .retrieve()
                .body(String.class);
    }

    @McpTool(description = "Get only the authenticated linked customer's credit requests from Telegram")
    public String getMyCreditsFromTelegram(
            @McpToolParam(description = "Telegram chatId of the user") String chatId) {

        var linkOpt = telegramLinkRepository.findByChatId(chatId);
        if (linkOpt.isEmpty()) {
            return "Votre compte Telegram n'est pas encore lié à votre compte E-Bank.";
        }
        RestClient restClient = RestClient.create("http://localhost:9999");
        return restClient.get()
                .uri("/api/credits/my")
                .header("Authorization", "Bearer " + linkOpt.get().getJwtToken())
                .retrieve()
                .body(String.class);
    }

    @McpTool(description = "Get only the authenticated linked customer's notifications from Telegram")
    public String getMyNotificationsFromTelegram(
            @McpToolParam(description = "Telegram chatId of the user") String chatId) {

        var linkOpt = telegramLinkRepository.findByChatId(chatId);
        if (linkOpt.isEmpty()) {
            return "Votre compte Telegram n'est pas encore lié à votre compte E-Bank.";
        }
        RestClient restClient = RestClient.create("http://localhost:9999");
        return restClient.get()
                .uri("/api/notifications/my")
                .header("Authorization", "Bearer " + linkOpt.get().getJwtToken())
                .retrieve()
                .body(String.class);
    }

    @McpTool(description = "Mark a customer's notification as read from Telegram")
    public String markNotificationReadFromTelegram(
            @McpToolParam(description = "Telegram chatId of the user") String chatId,
            @McpToolParam(description = "Notification ID") Long notificationId) {

        var linkOpt = telegramLinkRepository.findByChatId(chatId);
        if (linkOpt.isEmpty()) {
            return "Votre compte Telegram n'est pas encore lié à votre compte E-Bank.";
        }
        RestClient restClient = RestClient.create("http://localhost:9999");
        return restClient.put()
                .uri("/api/notifications/{id}/read", notificationId)
                .header("Authorization", "Bearer " + linkOpt.get().getJwtToken())
                .retrieve()
                .body(String.class);
    }

    public void deleteBankAccount(String id) {
        accountRepository.deleteById(id);
    }
}