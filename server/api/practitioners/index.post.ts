import * as practitionersRepo from '~/server/repositories/practitioners'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  if (!body.firstName || !body.lastName || !body.email || !body.address || !body.siret) {
    throw createError({
      statusCode: 400,
      message: 'Champs obligatoires manquants (nom, prénom, email, adresse, SIRET)',
    })
  }

  if (!/^\d{14}$/.test(body.siret)) {
    throw createError({
      statusCode: 400,
      message: 'Le SIRET doit contenir exactement 14 chiffres',
    })
  }

  const data = {
    firstName: body.firstName,
    lastName: body.lastName,
    email: body.email,
    phone: body.phone || null,
    address: body.address,
    siret: body.siret,
    profession: body.profession || 'Psychologue',
    taxMention: body.taxMention || 'TVA non applicable, article 261, 4, 1° du CGI',
  }

  // Upsert: if a practitioner already exists, update it
  const existing = await practitionersRepo.findFirst()

  if (existing) {
    return await practitionersRepo.update(existing.id, data)
  }

  return await practitionersRepo.create(data)
})
