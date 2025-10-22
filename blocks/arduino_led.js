console.log("Da load xong block");
Blockly.defineBlocksWithJsonArray([
  {
    "type": "led_on_delay",
    "message0": "Bật LED pin %1 trong %2 ms",
    "args0": [
      {
        "type": "field_number",
        "name": "PIN",
        "value": 13
      },
      {
        "type": "input_value",
        "name": "TIME",
        "check": "Number"
      }
    ],
    "previousStatement": null,
    "nextStatement": null,
    "colour": 160,
    "tooltip": "Bật LED trong thời gian",
    "helpUrl": ""
  }
]);
