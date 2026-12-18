import type { EmptyRequest } from "@shared/proto/ab-code/common"
import { AbCodeRecommendedModel, AbCodeRecommendedModelsResponse } from "@shared/proto/ab-code/models"
import type { Controller } from "../index"
import { refreshAbCodeRecommendedModels } from "./refreshAbCodeRecommendedModels"

export async function refreshAbCodeRecommendedModelsRpc(
	_controller: Controller,
	_request: EmptyRequest,
): Promise<AbCodeRecommendedModelsResponse> {
	const models = await refreshAbCodeRecommendedModels()
	return AbCodeRecommendedModelsResponse.create({
		recommended: models.recommended.map((model) =>
			AbCodeRecommendedModel.create({
				id: model.id,
				name: model.name,
				description: model.description,
				tags: model.tags,
			}),
		),
		free: models.free.map((model) =>
			AbCodeRecommendedModel.create({
				id: model.id,
				name: model.name,
				description: model.description,
				tags: model.tags,
			}),
		),
		abCodePass: (models.abCodePass ?? []).map((model) =>
			AbCodeRecommendedModel.create({
				id: model.id,
				name: model.name,
				description: model.description,
				tags: model.tags,
			}),
		),
		abCodeCloud: (models.abCodeCloud ?? []).map((model) =>
			AbCodeRecommendedModel.create({
				id: model.id,
				name: model.name,
				description: model.description,
				tags: model.tags,
			}),
		),
	})
}
