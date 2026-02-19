import * as practiceTypesRepo from '~/server/repositories/practiceTypes'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))

  const deleted = await practiceTypesRepo.remove(id)

  if (!deleted) {
    throw createError({
      statusCode: 404,
      message: 'Type de pratique non trouvé',
    })
  }

  return { success: true }
})
