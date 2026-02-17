import { eq } from 'drizzle-orm'
import { db } from '~/server/db'
import { practitioners } from '~/server/db/schema'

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

  // Upsert: if a practitioner already exists, update it
  const existing = await db.select().from(practitioners).limit(1)

  if (existing.length > 0) {
    const [updated] = await db
      .update(practitioners)
      .set({
        firstName: body.firstName,
        lastName: body.lastName,
        email: body.email,
        phone: body.phone || null,
        address: body.address,
        siret: body.siret,
        profession: body.profession || 'Psychologue',
        taxMention: body.taxMention || 'TVA non applicable, article 261, 4, 1° du CGI',
      })
      .where(eq(practitioners.id, existing[0].id))
      .returning()
    return updated
  }

  const [created] = await db
    .insert(practitioners)
    .values({
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email,
      phone: body.phone || null,
      address: body.address,
      siret: body.siret,
      profession: body.profession || 'Psychologue',
      taxMention: body.taxMention || 'TVA non applicable, article 261, 4, 1° du CGI',
    })
    .returning()
  return created
})
