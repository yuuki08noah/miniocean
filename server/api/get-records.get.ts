import { defineEventHandler } from 'h3'
import fs from 'node:fs'
import path from 'node:path'

export default defineEventHandler(async (event) => {
  const dataDir = path.resolve(process.cwd(), 'data')
  const filePath = path.join(dataDir, 'records.json')

  if (!fs.existsSync(filePath)) {
    return { success: true, records: [] }
  }

  try {
    const fileContent = fs.readFileSync(filePath, 'utf-8')
    const records = JSON.parse(fileContent)
    return { success: true, records }
  } catch (e) {
    return { success: false, records: [] }
  }
})
