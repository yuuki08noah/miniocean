import { defineEventHandler, readBody } from 'h3'
import fs from 'node:fs'
import path from 'node:path'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { score, timeElapsed, difficultyLevel, location, date } = body

  const record = {
    score,
    timeElapsed,
    difficultyLevel,
    location,
    date: date || new Date().toISOString()
  }

  const dataDir = path.resolve(process.cwd(), 'data')
  const filePath = path.join(dataDir, 'records.json')

  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir)
  }

  let records = []
  if (fs.existsSync(filePath)) {
    const fileContent = fs.readFileSync(filePath, 'utf-8')
    try {
      records = JSON.parse(fileContent)
    } catch (e) {
      records = []
    }
  }

  records.push(record)
  fs.writeFileSync(filePath, JSON.stringify(records, null, 2))

  return { success: true, record }
})
