import type {
	AbCodeAccountActionRequest,
	ProviderActionRequest,
} from "@ab-code/shared";
import type {
	AbCodeAccountBalance,
	AbCodeAccountOrganization,
	AbCodeAccountOrganizationBalance,
	AbCodeAccountOrganizationUsageTransaction,
	AbCodeAccountPaymentTransaction,
	AbCodeAccountUsageTransaction,
	AbCodeAccountUser,
	FeaturebaseTokenResponse,
	UserCurrentPlan,
} from "./types";

export interface AbCodeAccountOperations {
	fetchMe(): Promise<AbCodeAccountUser>;
	fetchBalance(userId?: string): Promise<AbCodeAccountBalance>;
	fetchUsageTransactions(
		userId?: string,
	): Promise<AbCodeAccountUsageTransaction[]>;
	fetchPaymentTransactions(
		userId?: string,
	): Promise<AbCodeAccountPaymentTransaction[]>;
	fetchUserOrganizations(): Promise<AbCodeAccountOrganization[]>;
	fetchOrganizationBalance(
		organizationId: string,
	): Promise<AbCodeAccountOrganizationBalance>;
	fetchOrganizationUsageTransactions(input: {
		organizationId: string;
		memberId?: string;
	}): Promise<AbCodeAccountOrganizationUsageTransaction[]>;
	switchAccount(organizationId?: string | null): Promise<void>;
	fetchFeaturebaseToken?(): Promise<FeaturebaseTokenResponse | undefined>;
	fetchCurrentUserPlan?(): Promise<UserCurrentPlan | undefined>;
}

export function isAbCodeAccountActionRequest(
	request: ProviderActionRequest,
): request is AbCodeAccountActionRequest {
	return request.action === "abCodeAccount";
}

export async function executeAbCodeAccountAction(
	request: AbCodeAccountActionRequest,
	service: AbCodeAccountOperations,
): Promise<unknown> {
	switch (request.operation) {
		case "fetchMe":
			return service.fetchMe();
		case "fetchBalance":
			return service.fetchBalance(request.userId);
		case "fetchUsageTransactions":
			return service.fetchUsageTransactions(request.userId);
		case "fetchPaymentTransactions":
			return service.fetchPaymentTransactions(request.userId);
		case "fetchUserOrganizations":
			return service.fetchUserOrganizations();
		case "fetchOrganizationBalance":
			return service.fetchOrganizationBalance(request.organizationId);
		case "fetchOrganizationUsageTransactions":
			return service.fetchOrganizationUsageTransactions({
				organizationId: request.organizationId,
				memberId: request.memberId,
			});
		case "switchAccount":
			await service.switchAccount(request.organizationId);
			return { updated: true };
		case "fetchFeaturebaseToken":
			return service.fetchFeaturebaseToken?.();
		case "fetchCurrentUserPlan":
			return service.fetchCurrentUserPlan?.();
		default: {
			const exhaustive: never = request;
			throw new Error(
				`Unsupported AB Code account operation: ${String(exhaustive)}`,
			);
		}
	}
}

export interface ProviderActionExecutor {
	runProviderAction(request: ProviderActionRequest): Promise<{
		result: unknown;
	}>;
}

export class RpcAbCodeAccountService implements AbCodeAccountOperations {
	private readonly executor: ProviderActionExecutor;

	constructor(executor: ProviderActionExecutor) {
		this.executor = executor;
	}

	public async fetchMe(): Promise<AbCodeAccountUser> {
		return this.request<AbCodeAccountUser>({
			action: "abCodeAccount",
			operation: "fetchMe",
		});
	}

	public async fetchBalance(userId?: string): Promise<AbCodeAccountBalance> {
		return this.request<AbCodeAccountBalance>({
			action: "abCodeAccount",
			operation: "fetchBalance",
			...(userId?.trim() ? { userId: userId.trim() } : {}),
		});
	}

	public async fetchUsageTransactions(
		userId?: string,
	): Promise<AbCodeAccountUsageTransaction[]> {
		return this.request<AbCodeAccountUsageTransaction[]>({
			action: "abCodeAccount",
			operation: "fetchUsageTransactions",
			...(userId?.trim() ? { userId: userId.trim() } : {}),
		});
	}

	public async fetchPaymentTransactions(
		userId?: string,
	): Promise<AbCodeAccountPaymentTransaction[]> {
		return this.request<AbCodeAccountPaymentTransaction[]>({
			action: "abCodeAccount",
			operation: "fetchPaymentTransactions",
			...(userId?.trim() ? { userId: userId.trim() } : {}),
		});
	}

	public async fetchUserOrganizations(): Promise<AbCodeAccountOrganization[]> {
		return this.request<AbCodeAccountOrganization[]>({
			action: "abCodeAccount",
			operation: "fetchUserOrganizations",
		});
	}

	public async fetchOrganizationBalance(
		organizationId: string,
	): Promise<AbCodeAccountOrganizationBalance> {
		const orgId = organizationId.trim();
		if (!orgId) {
			throw new Error("organizationId is required");
		}
		return this.request<AbCodeAccountOrganizationBalance>({
			action: "abCodeAccount",
			operation: "fetchOrganizationBalance",
			organizationId: orgId,
		});
	}

	public async fetchOrganizationUsageTransactions(input: {
		organizationId: string;
		memberId?: string;
	}): Promise<AbCodeAccountOrganizationUsageTransaction[]> {
		const orgId = input.organizationId.trim();
		if (!orgId) {
			throw new Error("organizationId is required");
		}
		return this.request<AbCodeAccountOrganizationUsageTransaction[]>({
			action: "abCodeAccount",
			operation: "fetchOrganizationUsageTransactions",
			organizationId: orgId,
			...(input.memberId?.trim() ? { memberId: input.memberId.trim() } : {}),
		});
	}

	public async switchAccount(organizationId?: string | null): Promise<void> {
		await this.request<{ updated: boolean }>({
			action: "abCodeAccount",
			operation: "switchAccount",
			organizationId: organizationId?.trim() || null,
		});
	}

	public async fetchFeaturebaseToken(): Promise<
		FeaturebaseTokenResponse | undefined
	> {
		return this.request<FeaturebaseTokenResponse | undefined>({
			action: "abCodeAccount",
			operation: "fetchFeaturebaseToken",
		});
	}

	public async fetchCurrentUserPlan(): Promise<UserCurrentPlan | undefined> {
		return this.request<UserCurrentPlan | undefined>({
			action: "abCodeAccount",
			operation: "fetchCurrentUserPlan",
		});
	}

	private async request<T>(request: AbCodeAccountActionRequest): Promise<T> {
		const response = await this.executor.runProviderAction(request);
		return response.result as T;
	}
}
