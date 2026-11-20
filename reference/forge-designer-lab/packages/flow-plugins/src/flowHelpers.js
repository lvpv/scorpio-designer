export function nodeById(model, id) {
  return (model?.nodes || []).find(item => item.id === id) || null
}

export function outgoing(model, id) {
  return (model?.edges || []).filter(edge => edge.source === id)
}

export function participantLabel(nodeType) {
  if (nodeType === 'approver')
    return '审批人'
  if (nodeType === 'carbonCopy')
    return '抄送人'
  if (nodeType === 'subProcess')
    return '子流程发起人'
  return '经办人'
}
