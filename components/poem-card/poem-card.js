// components/poem-card/poem-card.js
Component({
  properties: {
    poem: {
      type: Object,
      value: {}
    }
  },

  data: {
    dateStr: ''
  },

  observers: {
    'poem.createdAt': function(val) {
      if (val) {
        const date = new Date(val)
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        this.setData({ dateStr: `${month}.${day}` })
      }
    }
  },

  methods: {
    onTap() {
      this.triggerEvent('tap', { poem: this.properties.poem })
    }
  }
})