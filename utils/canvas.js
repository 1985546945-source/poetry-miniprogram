// utils/canvas.js

function drawPoemCard(poem, template, callback) {
  console.log('开始绘制，模板:', template, '诗歌:', poem.title)

  const query = wx.createSelectorQuery()
  query.select('#poemCanvas')
    .fields({ node: true, size: true })
    .exec((res) => {
      console.log('Canvas 查询结果:', res)

      if (!res || !res[0]) {
        console.error('Canvas 节点获取失败')
        wx.showToast({ title: 'Canvas 初始化失败', icon: 'none' })
        callback(null)
        return
      }

      const canvas = res[0].node
      const ctx = canvas.getContext('2d')
      const dpr = 2

      const width = 600
      const height = 900
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.scale(dpr, dpr)

      console.log('Canvas 初始化成功，尺寸:', width, height)

      // 清空
      ctx.clearRect(0, 0, width, height)

      try {
        // 绘制背景
        drawBackground(ctx, width, height, template)

        // 绘制装饰
        if (template === 'paper') {
          drawPaperTexture(ctx, width, height)
        }

        // 绘制内容
        const padding = 50
        let y = 100

        // 标题
        ctx.textAlign = 'center'
        ctx.textBaseline = 'top'
        ctx.fillStyle = '#2C2824'
        ctx.font = 'bold 32px "Georgia", "Noto Serif SC", serif'
        ctx.fillText(poem.title || '无题', width / 2, y)
        y += 56

        // 作者 + 日期
        ctx.fillStyle = '#8B7A6B'
        ctx.font = '16px "Georgia", "Noto Serif SC", serif'
        const author = poem.author || '匿名'
        const dateStr = formatDate(poem.createdAt)
        ctx.fillText(`${author} · ${dateStr}`, width / 2, y)
        y += 60

        // 分割线
        ctx.strokeStyle = '#EDE8E2'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(padding + 40, y)
        ctx.lineTo(width - padding - 40, y)
        ctx.stroke()
        y += 40

        // 正文
        const content = poem.content || ''
        const lines = content.split('\n')
        ctx.textAlign = 'left'
        ctx.textBaseline = 'top'
        ctx.fillStyle = '#2C2824'
        ctx.font = '18px "Georgia", "Noto Serif SC", serif'
        lines.forEach(line => {
          const wrappedLines = wrapText(ctx, line, width - padding * 2 - 40)
          wrappedLines.forEach(wrapped => {
            ctx.fillText(wrapped, padding + 20, y)
            y += 36
          })
        })
        y += 20

        // 心情随记
        if (poem.mood) {
          ctx.strokeStyle = '#EDE8E2'
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(padding + 40, y)
          ctx.lineTo(width - padding - 40, y)
          ctx.stroke()
          y += 30

          ctx.textAlign = 'left'
          ctx.textBaseline = 'top'
          ctx.fillStyle = '#4A443E'
          ctx.font = '15px "Georgia", "Noto Serif SC", serif'
          const moodText = `“${poem.mood}”`
          const moodLines = wrapText(ctx, moodText, width - padding * 2 - 60)
          const moodHeight = moodLines.length * 30 + 24
          const moodX = padding + 10
          const moodY = y - 4
          ctx.fillStyle = 'rgba(245, 240, 234, 0.7)'
          ctx.beginPath()
          roundRect(ctx, moodX, moodY, width - padding * 2 - 20, moodHeight + 8, 12)
          ctx.fill()
          ctx.fillStyle = '#CDBEB2'
          ctx.beginPath()
          roundRect(ctx, moodX, moodY + 8, 4, moodHeight - 8, 2)
          ctx.fill()
          ctx.fillStyle = '#4A443E'
          ctx.font = '15px "Georgia", "Noto Serif SC", serif'
          moodLines.forEach((line, i) => {
            ctx.fillText(line, moodX + 20, moodY + 8 + i * 30)
          })
          y += moodHeight + 20
        }

        // 标签
        if (poem.tags && poem.tags.length > 0) {
          ctx.textAlign = 'center'
          ctx.textBaseline = 'top'
          let tagX = width / 2 - (poem.tags.length * 50) / 2
          poem.tags.forEach(tag => {
            const tagText = `#${tag}`
            ctx.fillStyle = '#EDE8E2'
            ctx.font = '13px "Georgia", "Noto Serif SC", serif'
            const metrics = ctx.measureText(tagText)
            const tw = metrics.width + 24
            const th = 32
            const tx = tagX
            const ty = y
            ctx.beginPath()
            roundRect(ctx, tx, ty, tw, th, 16)
            ctx.fill()
            ctx.fillStyle = '#4D453F'
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            ctx.fillText(tagText, tx + tw / 2, ty + th / 2 + 1)
            tagX += tw + 10
            y = ty + th + 10
          })
        }

        // 底部脚标
        ctx.textAlign = 'center'
        ctx.textBaseline = 'bottom'
        ctx.fillStyle = '#B8ADA3'
        ctx.font = '12px "Georgia", "Noto Serif SC", serif'
        ctx.fillText('诗·集 · 为你收纳诗意', width / 2, height - 30)

        console.log('绘制完成，开始导出图片')

        // 导出图片
        wx.canvasToTempFilePath({
          canvas: canvas,
          success: (res) => {
            console.log('导出成功:', res.tempFilePath)
            callback(res.tempFilePath)
          },
          fail: (err) => {
            console.error('导出失败:', err)
            wx.showToast({ title: '导出失败，请重试', icon: 'none' })
            callback(null)
          }
        })
      } catch (e) {
        console.error('绘制过程出错:', e)
        wx.showToast({ title: '绘制出错，请重试', icon: 'none' })
        callback(null)
      }
    })
}

// roundRect 独立函数（不依赖 prototype）
function roundRect(ctx, x, y, w, h, r) {
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
}

// 背景绘制
function drawBackground(ctx, width, height, template) {
  switch (template) {
    case 'white':
      ctx.fillStyle = '#FFFFFF'
      ctx.fillRect(0, 0, width, height)
      ctx.strokeStyle = '#EDE8E2'
      ctx.lineWidth = 1
      ctx.strokeRect(0, 0, width, height)
      break
    case 'paper':
      const gradient = ctx.createLinearGradient(0, 0, width, height)
      gradient.addColorStop(0, '#F5F0EA')
      gradient.addColorStop(0.5, '#F8F5F0')
      gradient.addColorStop(1, '#F0EBE4')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, width, height)
      for (let i = 0; i < 300; i++) {
        const x = Math.random() * width
        const y = Math.random() * height
        const r = Math.random() * 2
        const alpha = Math.random() * 0.1
        ctx.fillStyle = `rgba(139, 122, 107, ${alpha})`
        ctx.beginPath()
        ctx.arc(x, y, r, 0, Math.PI * 2)
        ctx.fill()
      }
      break
    case 'gradient':
      const grad = ctx.createLinearGradient(0, 0, width, height)
      grad.addColorStop(0, '#F9D9B1')
      grad.addColorStop(0.4, '#F0C9B5')
      grad.addColorStop(0.7, '#D4B8C8')
      grad.addColorStop(1, '#BFA5B8')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, width, height)
      for (let i = 0; i < 8; i++) {
        const x = Math.random() * width
        const y = Math.random() * height
        const r = 40 + Math.random() * 80
        const grad2 = ctx.createRadialGradient(x, y, 0, x, y, r)
        grad2.addColorStop(0, `rgba(255, 255, 255, ${0.1 + Math.random() * 0.15})`)
        grad2.addColorStop(1, 'rgba(255, 255, 255, 0)')
        ctx.fillStyle = grad2
        ctx.beginPath()
        ctx.arc(x, y, r, 0, Math.PI * 2)
        ctx.fill()
      }
      break
  }
}

// 宣纸纹理
function drawPaperTexture(ctx, width, height) {
  const spots = [
    { x: 60, y: 80, r: 100, alpha: 0.04 },
    { x: width - 60, y: 120, r: 80, alpha: 0.035 },
    { x: 80, y: height - 80, r: 120, alpha: 0.03 },
    { x: width - 70, y: height - 100, r: 90, alpha: 0.04 },
    { x: width / 2, y: 200, r: 150, alpha: 0.025 },
    { x: width / 2 + 50, y: height - 150, r: 130, alpha: 0.025 },
  ]
  spots.forEach(spot => {
    const grad = ctx.createRadialGradient(spot.x, spot.y, 0, spot.x, spot.y, spot.r)
    grad.addColorStop(0, `rgba(158, 123, 107, ${spot.alpha})`)
    grad.addColorStop(0.5, `rgba(158, 123, 107, ${spot.alpha * 0.5})`)
    grad.addColorStop(1, 'rgba(158, 123, 107, 0)')
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.arc(spot.x, spot.y, spot.r, 0, Math.PI * 2)
    ctx.fill()
  })
}

// 文本换行
function wrapText(ctx, text, maxWidth) {
  const lines = []
  let currentLine = ''
  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    const testLine = currentLine + char
    const metrics = ctx.measureText(testLine)
    if (metrics.width > maxWidth && currentLine.length > 0) {
      lines.push(currentLine)
      currentLine = char
    } else {
      currentLine = testLine
    }
  }
  if (currentLine) lines.push(currentLine)
  return lines
}

// 格式化日期
function formatDate(timestamp) {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}.${month}.${day}`
}

module.exports = { drawPoemCard }