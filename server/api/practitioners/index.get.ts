import * as practitionersRepo from '~/server/repositories/practitioners'

export default defineEventHandler(async () => {
  return await practitionersRepo.findAll()
})
