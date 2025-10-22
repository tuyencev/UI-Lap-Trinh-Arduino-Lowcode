console.log('Generator loaded');

Blockly.JavaScript['led_on_delay'] = function(block) {
  console.log('Generator loaded fgdfsd');
  var pin = block.getFieldValue('PIN');
  var time = Blockly.JavaScript.valueToCode(block, 'TIME', Blockly.JavaScript.ORDER_ATOMIC) || '500';
  var code = `digitalWrite(${pin}, HIGH);\ndelay(${time});\ndigitalWrite(${pin}, LOW);\n`;
  return code;
};
