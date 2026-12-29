<p align="center">
  <a href="https://awesome-umi.vercel.app/"><img src="site/logo.svg" width="72" alt="Awesome UMI"></a>
</p>

<h1 align="center">Awesome UMI</h1>

<p align="center">Devices, datasets and code for the Universal Manipulation Interface.<br>
<a href="https://awesome-umi.vercel.app/"><b>Explore the site</b></a> · <a href="CATALOG.md">Full list</a></p>

<p align="center">
  <a href="https://awesome-umi.vercel.app/#learn"><img src="site/explainer.gif" width="100%" alt="Explainer: a UMI gripper folds a cloth, software recovers its motion, a model pre-trains on many demonstrations, and a robot repeats the task"></a>
</p>

## What is UMI?

A person does a task holding the robot's gripper in their own hand. Cameras on the gripper record it, software recovers how the gripper moved, and a robot learns from that. No robot is needed while recording, so data can be collected in homes, shops and factories.

| Record | Recover the motion | Train | Run |
| --- | --- | --- | --- |
| Video and jaw opening from handheld grippers | Gripper position and rotation in every frame | Predict the next moves from what the gripper sees | The same jaws and camera on a robot |

Start with Stanford's original [project page](https://umi-gripper.github.io/) and [code](https://github.com/real-stanford/universal_manipulation_interface).

## Kinds of device

<table>
<tr>
<td width="50%" valign="top" align="center"><a href="https://umi-gripper.github.io/"><img src="site/assets/figures/umi.jpg" alt="UMI"></a><br><b>Handheld grippers</b><br><sub>Example: <a href="https://umi-gripper.github.io/">UMI</a></sub></td>
<td width="50%" valign="top" align="center"><a href="https://dex-umi.github.io/"><img src="site/assets/figures/dexumi.jpg" alt="DexUMI"></a><br><b>Gloves and hand exoskeletons</b><br><sub>Example: <a href="https://dex-umi.github.io/">DexUMI</a></sub></td>
</tr>
<tr>
<td width="50%" valign="top" align="center"><a href="https://airexo.github.io/"><img src="site/assets/figures/airexo.jpg" alt="AirExo"></a><br><b>Arm exoskeletons</b><br><sub>Example: <a href="https://airexo.github.io/">AirExo</a></sub></td>
<td width="50%" valign="top" align="center"><a href="https://umi-ft.github.io/"><img src="site/assets/figures/umi-ft.jpg" alt="UMI-FT"></a><br><b>Touch and force</b><br><sub>Example: <a href="https://umi-ft.github.io/">UMI-FT</a></sub></td>
</tr>
</table>

## Browse

<p align="center">
  <a href="https://awesome-umi.vercel.app/#browse"><img src="site/screenshot-browse.png" width="100%" alt="The device browser on the site"></a>
</p>

Search devices, datasets and code on the [site](https://awesome-umi.vercel.app/#browse), or read the [full list](CATALOG.md). To add something, see [Contributing](CATALOG.md#contributing).

## Run the site locally

The site is plain HTML, CSS and JavaScript in [`site/`](site), with no build step.

```bash
python3 -m http.server -d site 8000
```

Every push to `dev` deploys to [awesome-umi.vercel.app](https://awesome-umi.vercel.app/).

## Follow

Maintained by Pruthvi Geedh: [LinkedIn](https://www.linkedin.com/in/pruthvigeedh/) · [Substack](https://pruthvigeedh.substack.com/)

## License

The directory's original content and code are licensed under the [MIT License](https://opensource.org/license/mit/). Listed projects, datasets, names and preview images remain the property of their respective owners and are subject to their own licenses. Inclusion does not imply ownership, affiliation or endorsement.
